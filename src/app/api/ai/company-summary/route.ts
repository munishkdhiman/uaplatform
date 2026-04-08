/**
 * POST /api/ai/company-summary
 * Body: { cin: string }
 * Returns: { headline, bulls[], bears[], verdict, model }
 * Auth: Premium only
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getCompanyByCin } from '@/lib/companyDataLoader';
import { genai, SMART_MODEL } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    if (session.user.tier !== 'premium' && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Premium subscription required.' }, { status: 403 });
    }

    const { cin } = await req.json();
    if (!cin) return NextResponse.json({ error: 'CIN required.' }, { status: 400 });

    const data = getCompanyByCin(cin);
    if (!data) return NextResponse.json({ error: 'Company not found.' }, { status: 404 });

    const c = data.company;
    const ki = data.key_indicators ?? {};

    const prompt = `You are a senior equity analyst specializing in Indian unlisted private companies.
Analyze the following company data and provide a structured investment brief.

Company: ${c.legal_name}
CIN: ${c.cin}
Sector: ${c.classification ?? 'Private'}
Status: ${c.efiling_status ?? 'Unknown'}
Incorporated: ${c.incorporation_date}
Paid-up Capital: ₹${((c.paid_up_capital ?? 0) / 1e7).toFixed(2)} Cr
Authorized Capital: ₹${((c.authorized_capital ?? 0) / 1e7).toFixed(2)} Cr
Revenue: ${ki.revenue ?? 'Not Available'}
Profit: ${ki.profit ?? 'Not Available'}
Employee Count: ${ki.employee_count ?? 'Not Available'}
Bureau Defaults: ${ki.bureau_defaults === true ? 'Yes' : ki.bureau_defaults === false ? 'None' : 'Unknown'}
Pending Legal Cases: ${ki.pending_cases_filed_against_this_corporate === true ? 'Yes' : 'None'}
Description: ${data.description?.desc_thousand_char?.slice(0, 500) ?? 'Not available'}

Respond ONLY with a valid JSON object (no markdown, no code blocks) in this exact format:
{
  "headline": "<2 sentence executive summary>",
  "bulls": ["<bull point 1>", "<bull point 2>", "<bull point 3>"],
  "bears": ["<bear point 1>", "<bear point 2>", "<bear point 3>"],
  "verdict": "<BUY / HOLD / AVOID> — <one sentence rationale>",
  "riskRating": "<LOW / MEDIUM / HIGH>"
}`;

    const response = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.4, maxOutputTokens: 800 },
    });

    const raw = response.text ?? '';
    // Strip markdown code fences if present
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json({ ...parsed, model: SMART_MODEL });
  } catch (err) {
    console.error('AI summary error:', err);
    return NextResponse.json({ error: 'AI analysis failed. Please try again.' }, { status: 500 });
  }
}
