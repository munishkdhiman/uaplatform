/**
 * POST /api/ai/podcast
 * Body: { cin: string }
 * Returns: { script: string, title: string, duration: string }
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

    const prompt = `Write a 3-minute financial podcast script (approximately 420 words) about this Indian unlisted company.
The script should sound like a professional CNBC TV18 anchor speaking directly to retail HNI investors.

Company: ${c.legal_name}
Sector: ${c.classification ?? 'Private'}
Incorporated: ${c.incorporation_date} | State: ${c.registered_address?.state ?? 'India'}
Paid-up Capital: ₹${((c.paid_up_capital ?? 0) / 1e7).toFixed(2)} Cr
Revenue: ${ki.revenue ?? 'undisclosed'}
Profit: ${ki.profit ?? 'undisclosed'}
Employees: ${ki.employee_count ?? 'not disclosed'}
Description: ${data.description?.desc_thousand_char?.slice(0, 600) ?? ''}

Structure the script in 5 sections with these exact labels on separate lines:
[INTRO]
[BUSINESS OVERVIEW]  
[FINANCIAL SNAPSHOT]
[RISK FLAGS]
[OUTLOOK & VERDICT]

Rules:
- Use ₹ symbol for amounts, say "crore" not "Cr"
- Natural conversational tone, no bullet points in script
- Include at least one Hindi business idiom naturally
- End with "This is UA Platform intelligence. Subscribe for full access."
- Output the script text only, no JSON`;

    const response = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.7, maxOutputTokens: 1200 },
    });

    const script = response.text ?? '';
    const wordCount = script.split(/\s+/).length;
    const estimatedMinutes = Math.round(wordCount / 140);

    return NextResponse.json({
      script,
      title: `${c.legal_name} — Investment Brief`,
      duration: `~${estimatedMinutes} min read`,
      wordCount,
    });
  } catch (err) {
    console.error('Podcast generation error:', err);
    return NextResponse.json({ error: 'Podcast generation failed. Please try again.' }, { status: 500 });
  }
}
