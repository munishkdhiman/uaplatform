/**
 * POST /api/ai/web-research
 * Body: { cin: string, companyName: string }
 * Returns: { items: ResearchItem[], lastUpdated: string }
 * Auth: Premium only
 * Uses Gemini with Google Search grounding for live web data
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { genai, SMART_MODEL } from '@/lib/gemini';

export interface ResearchItem {
  title: string;
  summary: string;
  category: 'news' | 'regulatory' | 'funding' | 'award' | 'general';
  date?: string;
  source?: string;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    if (session.user.tier !== 'premium' && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Premium subscription required.' }, { status: 403 });
    }

    const { cin, companyName } = await req.json();
    if (!companyName) return NextResponse.json({ error: 'Company name required.' }, { status: 400 });

    const prompt = `Research recent news and updates about "${companyName}" (CIN: ${cin}), an Indian private company.
Find and summarize:
1. Recent business news (last 12 months)
2. Regulatory actions or MCA filings
3. Funding rounds or investor activity
4. Awards, expansions, or product launches
5. Any controversy or legal matters

Respond ONLY with a valid JSON array (no markdown) of up to 6 items in this format:
[
  {
    "title": "<headline>",
    "summary": "<2-3 sentence summary>",
    "category": "<news|regulatory|funding|award|general>",
    "date": "<approximate date or period if known>",
    "source": "<publication or source name if identifiable>"
  }
]
If no specific recent information is found, include 2-3 general industry context items about the company's sector.`;

    const response = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.3,
        maxOutputTokens: 1000,
        tools: [{ googleSearch: {} }],
      },
    });

    const raw = response.text ?? '[]';
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let items: ResearchItem[] = [];
    try {
      items = JSON.parse(cleaned);
    } catch {
      // If parse fails, return empty
      items = [];
    }

    return NextResponse.json({
      items,
      lastUpdated: new Date().toISOString(),
      groundingUsed: true,
    });
  } catch (err) {
    console.error('Web research error:', err);
    return NextResponse.json({ error: 'Research unavailable at this time.' }, { status: 500 });
  }
}
