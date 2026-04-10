/**
 * POST /api/ai/ipo-summary
 * Body: { cin: string }
 *
 * Uses Gemini with Google Search grounding to check SEBI website in real-time
 * for actual DRHP/RHP filing status, then saves result to override file.
 */
import { NextRequest, NextResponse } from 'next/server';
import { getCompanyByCin } from '@/lib/companyDataLoader';
import { genai, DEEP_MODEL } from '@/lib/gemini';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';
import { revalidatePath } from 'next/cache';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  }

  try {
    const { cin } = await req.json();
    if (!cin) return NextResponse.json({ error: 'CIN required.' }, { status: 400 });

    const data = getCompanyByCin(cin);
    if (!data) return NextResponse.json({ error: 'Company not found.' }, { status: 404 });

    const c = data.company;
    const ki = data.key_indicators ?? {};

    // ── Step 1: Grounded search — check SEBI website for real filing status ──
    const searchPrompt = `Search the SEBI website (sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpo=yes) and the web for any DRHP, RHP, or IPO filing by "${c.legal_name}" (CIN: ${c.cin}, incorporated in India). Also search for recent news about their IPO status in 2024 and 2025.

Then answer ONLY with a JSON object. No markdown, no backticks, no explanation.

Company context:
- Name: ${c.legal_name}
- Sector: ${c.classification ?? 'Unknown'}
- Incorporated: ${c.incorporation_date ?? 'Unknown'}
- Paid-up Capital: ₹${((c.paid_up_capital ?? 0) / 1e7).toFixed(2)} Cr
- Revenue: ${ki.revenue ?? 'Not disclosed'}
- Compliance: ${c.active_compliance ?? 'Unknown'}

ipoStatus decision rules (pick EXACTLY one):
- "DRHP Filed"       → company has submitted DRHP to SEBI and it is under review
- "RHP Filed"        → Red Herring Prospectus filed, IPO subscription is open or imminent
- "SEBI Observations" → SEBI has issued official observations/approval on the DRHP
- "SEBI Approved"    → SEBI approved the DRHP but IPO date not yet announced
- "IPO Postponed"    → DRHP was filed AND approved by SEBI, but company has deferred/postponed the listing
- "Listed"           → already trading on NSE/BSE
- "No DRHP"         → ONLY if there is genuinely NO filing of any kind on SEBI records

IMPORTANT: If search results show a filing happened but IPO is on hold/deferred/postponed, use "IPO Postponed" — NOT "No DRHP".

For filingDate use ISO format YYYY-MM-DD if known, otherwise null.
For sebiUrl use the direct SEBI document URL if you found one, otherwise null.

Respond with ONLY this JSON:
{"ipoStatus":"No DRHP","filingDate":null,"sebiUrl":null,"statusContext":"one sentence about current status","drhpSummary":"max 60 words about the IPO journey","keyHighlights":["point 1","point 2","point 3"],"watchPoints":["risk 1","risk 2","risk 3"],"investorVerdict":"MEDIUM TERM - one sentence rationale","ipoReadinessScore":5}`;

    console.log(`[ipo-summary] Calling Gemini with Google Search grounding for ${c.legal_name} (${cin})`);

    const res = await genai.models.generateContent({
      model: DEEP_MODEL,
      contents: [{ role: 'user', parts: [{ text: searchPrompt }] }],
      config: {
        temperature: 0.1,
        maxOutputTokens: 800,
        thinkingConfig: { thinkingBudget: 0 },
        tools: [{ googleSearch: {} }],
      },
    });

    const raw = (res.text ?? '').trim();
    console.log(`[ipo-summary] grounded response (first 500):\n${raw.slice(0, 500)}`);

    // Extract JSON from response (model may wrap it in prose after grounding)
    const start = raw.indexOf('{');
    const end   = raw.lastIndexOf('}');
    if (start < 0 || end <= start) {
      console.error('[ipo-summary] No JSON found in response. Raw:', raw);
      return NextResponse.json({
        error: 'AI did not return structured JSON. The search may have failed.',
        rawResponse: raw.slice(0, 400),
      }, { status: 500 });
    }
    const jsonStr = raw.slice(start, end + 1);

    let parsed: any;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      console.error('[ipo-summary] JSON parse failed. Extracted:', jsonStr.slice(0, 300));
      return NextResponse.json({
        error: 'AI returned malformed JSON. Please try again.',
        rawResponse: raw.slice(0, 400),
      }, { status: 500 });
    }

    // Normalise fields
    const VALID_STATUSES = ['DRHP Filed', 'RHP Filed', 'SEBI Observations', 'SEBI Approved', 'IPO Postponed', 'Listed', 'No DRHP'];
    if (!VALID_STATUSES.includes(parsed.ipoStatus)) parsed.ipoStatus = 'No DRHP';
    parsed.ipoReadinessScore = Math.min(10, Math.max(1, Number(parsed.ipoReadinessScore) || 5));
    if (!Array.isArray(parsed.keyHighlights)) parsed.keyHighlights = ['See company filings for details.'];
    if (!Array.isArray(parsed.watchPoints))   parsed.watchPoints   = ['Review MCA filings carefully.'];
    if (typeof parsed.sebiUrl !== 'string')   parsed.sebiUrl = null;
    if (typeof parsed.filingDate !== 'string') parsed.filingDate = null;

    // ── Step 2: Persist to override file atomically ───────────────────────────
    const overridesDir = path.join(process.cwd(), 'data', 'overrides');
    if (!fs.existsSync(overridesDir)) fs.mkdirSync(overridesDir, { recursive: true });
    const overrideFile = path.join(overridesDir, `${cin}.json`);
    let current: Record<string, unknown> = {};
    if (fs.existsSync(overrideFile)) {
      try { current = JSON.parse(fs.readFileSync(overrideFile, 'utf-8')); } catch { /* start fresh */ }
    }
    current.ai_ipo = parsed;
    fs.writeFileSync(overrideFile, JSON.stringify(current, null, 2), 'utf-8');
    console.log(`✅ [ipo-summary] Saved ai_ipo for ${cin}: status="${parsed.ipoStatus}", sebiUrl="${parsed.sebiUrl}"`);

    // Revalidate CDP so status shows immediately
    revalidatePath(`/company/${cin}`);

    return NextResponse.json({
      ...parsed,
      model: DEEP_MODEL,
      groundedSearch: true,
      saved: true,
    });

  } catch (err: any) {
    console.error('[ipo-summary] exception:', err?.message ?? err);
    return NextResponse.json(
      { error: `IPO analysis failed: ${err?.message ?? 'Unknown error'}` },
      { status: 500 }
    );
  }
}
