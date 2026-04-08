/**
 * AI Enrichment — Gemini-powered generators for fields that require online/AI sources.
 * Per mapping.xlsx: SWOT, Astro Insight, descriptions, sector outlook.
 */
import { genai, SMART_MODEL, DEEP_MODEL } from './gemini';
import type { ProbeData } from './probeTypes';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AstroInsight {
  sign: string;
  tagline: string;
  insight: string;
  generatedAt: string;
}

export interface SWOTResult {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  generatedAt: string;
}

export interface AIEnrichmentResult {
  swot?: SWOTResult;
  astro?: AstroInsight;
  descHundred?: string;
  descFiveHundred?: string;
  descThousand?: string;
  sectorOutlook?: string;
}

// ─── Context builder ──────────────────────────────────────────────────────────

function buildCompanyContext(data: ProbeData): string {
  const c = data.company;
  const ki = data.key_indicators ?? {};
  const desc = data.description?.desc_thousand_char ?? '';

  const standalones = (data.financials ?? [])
    .filter((f) => f.nature?.toUpperCase() === 'STANDALONE')
    .sort((a, b) => new Date(b.year).getTime() - new Date(a.year).getTime());
  const latest = standalones[0];
  const pnl = latest?.pnl?.lineItems;
  const ratios = latest?.ratios;

  return `
Company: ${c.legal_name}
CIN: ${c.cin}
Classification: ${c.classification ?? 'Private'}
Incorporated: ${c.incorporation_date ?? 'Unknown'}
State: ${c.registered_address?.state ?? 'Unknown'}
Industry: ${data.industry_segments?.map((s) => s.industry).join(', ') ?? 'Unknown'}
Description: ${desc || 'Not available'}

Financials (${latest?.year ?? 'N/A'}):
Revenue: ₹${((pnl?.net_revenue ?? 0) / 1e7).toFixed(2)} Cr
PAT: ₹${((pnl?.profit_after_tax ?? 0) / 1e7).toFixed(2)} Cr
Net Margin: ${ratios?.net_margin?.toFixed(1) ?? 'N/A'}%
D/E Ratio: ${ratios?.debt_by_equity?.toFixed(2) ?? 'N/A'}
ROE: ${ratios?.return_on_equity?.toFixed(1) ?? 'N/A'}%

Key Indicators:
Revenue Band: ${ki.revenue ?? 'N/A'}
Profit Band: ${ki.profit ?? 'N/A'}
Bureau Defaults: ${ki.bureau_defaults ? 'YES' : 'None'}
Pending Cases: ${ki.pending_cases_filed_against_this_corporate ? 'YES' : 'None'}
GST Delay: ${ki.gst_filing_delay ? 'Yes' : 'No'}
EPF Delay: ${ki.epf_payment_delay ? 'Yes' : 'No'}
Employee Count: ${ki.employee_count ?? 'Unknown'}
`.trim();
}

// ─── SWOT Generator ──────────────────────────────────────────────────────────

export async function generateSWOT(data: ProbeData): Promise<SWOTResult | null> {
  const context = buildCompanyContext(data);
  const prompt = `You are a senior equity research analyst specializing in Indian unlisted companies.
Based ONLY on the data below, generate a concise SWOT analysis.

${context}

Respond ONLY with valid JSON (no markdown). Format:
{
  "strengths": ["...", "..."],
  "weaknesses": ["...", "..."],
  "opportunities": ["...", "..."],
  "threats": ["...", "..."]
}`;

  try {
    const res = await genai.models.generateContent({
      model: DEEP_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.3, maxOutputTokens: 800 },
    });
    const raw = (res.text ?? '').replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(raw);
    return {
      strengths: parsed.strengths ?? [],
      weaknesses: parsed.weaknesses ?? [],
      opportunities: parsed.opportunities ?? [],
      threats: parsed.threats ?? [],
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('SWOT generation failed:', err);
    return null;
  }
}

// ─── Astro Insight Generator ──────────────────────────────────────────────────

export async function generateAstroInsight(data: ProbeData): Promise<AstroInsight | null> {
  const c = data.company;
  const incDate = c.incorporation_date ?? '';
  const ki = data.key_indicators ?? {};

  const prompt = `You are a fun astrology bot that gives witty, tongue-in-cheek financial insights for companies based on their incorporation date zodiac sign.

Company: ${c.legal_name}
Incorporation Date: ${incDate}
Revenue Band: ${ki.revenue ?? 'Unknown'}
Bureau Defaults: ${ki.bureau_defaults ? 'YES' : 'None'}
Status: ${c.efiling_status ?? 'Unknown'}

Determine the Western zodiac sign from the incorporation month/day. Write a SHORT, humorous, astrology-flavoured financial insight (2-3 sentences max). It should be LIGHTHEARTED and clearly NOT financial advice.

Respond ONLY with valid JSON:
{
  "sign": "<Zodiac Sign>",
  "tagline": "<Company Name> (Incorporated <Month> <Year>)",
  "insight": "<2-3 sentence astrological insight — witty, not serious>"
}`;

  try {
    const res = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.8, maxOutputTokens: 300 },
    });
    const raw = (res.text ?? '').replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(raw);
    return {
      sign: parsed.sign ?? 'Unknown',
      tagline: parsed.tagline ?? '',
      insight: parsed.insight ?? '',
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Astro insight generation failed:', err);
    return null;
  }
}

// ─── Description Enrichment ───────────────────────────────────────────────────

export async function generateDescriptions(data: ProbeData): Promise<{
  descHundred: string;
  descFiveHundred: string;
  descThousand: string;
} | null> {
  const c = data.company;
  const existing = data.description?.desc_thousand_char ?? '';
  const industry = data.industry_segments?.map((s) => s.industry).join(', ') ?? '';

  const prompt = `You are a financial content writer specializing in Indian unlisted companies.
Write concise, factual company descriptions based on the data below. Do NOT fabricate financials.

Company: ${c.legal_name}
Classification: ${c.classification ?? 'Private Company'}
Industry: ${industry}
Incorporated: ${c.incorporation_date} in ${c.registered_address?.state ?? 'India'}
Existing description: ${existing || 'None provided'}

Generate three descriptions of different lengths:
Respond ONLY with valid JSON:
{
  "descHundred": "<~100 char tagline — what the company does>",
  "descFiveHundred": "<~500 char description — business overview>",
  "descThousand": "<~1000 char full description — business, products, operations, market>"
}`;

  try {
    const res = await genai.models.generateContent({
      model: DEEP_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.4, maxOutputTokens: 600 },
    });
    const raw = (res.text ?? '').replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(raw);
    return {
      descHundred: parsed.descHundred ?? '',
      descFiveHundred: parsed.descFiveHundred ?? '',
      descThousand: parsed.descThousand ?? '',
    };
  } catch (err) {
    console.error('Description generation failed:', err);
    return null;
  }
}

// ─── Full enrichment pipeline ─────────────────────────────────────────────────

/**
 * Run all AI enrichment for a company and return the result.
 * Fields are only overridden if AI succeeds.
 */
export async function runFullEnrichment(data: ProbeData): Promise<AIEnrichmentResult> {
  const result: AIEnrichmentResult = {};

  const [swot, astro, descs] = await Promise.allSettled([
    generateSWOT(data),
    generateAstroInsight(data),
    generateDescriptions(data),
  ]);

  if (swot.status === 'fulfilled' && swot.value) result.swot = swot.value;
  if (astro.status === 'fulfilled' && astro.value) result.astro = astro.value;
  if (descs.status === 'fulfilled' && descs.value) {
    result.descHundred = descs.value.descHundred;
    result.descFiveHundred = descs.value.descFiveHundred;
    result.descThousand = descs.value.descThousand;
  }

  return result;
}
