/**
 * AI Enrichment — Gemini-powered generators for fields that require AI/online sources.
 * Exports both prompt builders (so admin can preview/edit prompts) and generators.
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
  news?: NewsArticle[];
}

export interface NewsArticle {
  title: string;
  link: string;
  publishedAt: string;
  sentiment: string;
}

// ─── Context builder ──────────────────────────────────────────────────────────

export function buildCompanyContext(data: ProbeData): string {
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

// ─── Global prompt loader ─────────────────────────────────────────────────────

import fs from 'fs';

const GLOBAL_PROMPTS_FILE = process.cwd() + '/data/ai-prompts.json';

interface SavedPrompts { swot?: string; astro?: string; descriptions?: string; news?: string; ipo?: string; }

function loadGlobalPrompts(): SavedPrompts {
  try {
    if (fs.existsSync(GLOBAL_PROMPTS_FILE)) {
      return JSON.parse(fs.readFileSync(GLOBAL_PROMPTS_FILE, 'utf-8')) as SavedPrompts;
    }
  } catch { /* fall through to defaults */ }
  return {};
}

/**
 * Resolve the effective prompt for a section:
 *   1. Custom prompt passed directly (highest priority)
 *   2. Global saved prompt from data/ai-prompts.json + {{context}} injected
 *   3. Built-in default
 */
function resolvePrompt(
  section: 'swot' | 'astro' | 'descriptions' | 'news' | 'ipo',
  data: ProbeData,
  customPrompt?: string
): string {
  if (customPrompt) return customPrompt;

  const global = loadGlobalPrompts();
  const globalTemplate = global[section];
  if (globalTemplate) {
    const context = buildCompanyContext(data);
    return globalTemplate.replace('{{context}}', context);
  }

  // Built-in defaults
  if (section === 'swot')         return buildDefaultSWOTPrompt(data);
  if (section === 'astro')        return buildDefaultAstroPrompt(data);
  if (section === 'descriptions') return buildDefaultDescriptionsPrompt(data);
  if (section === 'news')         return buildDefaultNewsPrompt(data);
  if (section === 'ipo')          return buildDefaultIPOPrompt(data);
  return '';
}


export function buildDefaultSWOTPrompt(data: ProbeData): string {
  const context = buildCompanyContext(data);
  return `You are a senior equity research analyst specializing in Indian unlisted companies.
Based ONLY on the data below, generate a concise SWOT analysis. Do NOT include data not present below.

${context}

Respond ONLY with valid JSON (no markdown fences). Format:
{
  "strengths": ["point 1", "point 2", "..."],
  "weaknesses": ["point 1", "..."],
  "opportunities": ["point 1", "..."],
  "threats": ["point 1", "..."]
}`;
}

export function buildDefaultAstroPrompt(data: ProbeData): string {
  const c = data.company;
  const ki = data.key_indicators ?? {};
  return `You are a fun astrology bot that gives witty, tongue-in-cheek financial insights for companies based on their incorporation date zodiac sign.

Company: ${c.legal_name}
Incorporation Date: ${c.incorporation_date ?? 'Unknown'}
Revenue Band: ${ki.revenue ?? 'Unknown'}
Bureau Defaults: ${ki.bureau_defaults ? 'YES' : 'None'}
Status: ${c.efiling_status ?? 'Unknown'}

Determine the Western zodiac sign from the incorporation month/day.
Write a SHORT, humorous, astrology-flavoured financial insight (2-3 sentences max).
It should be LIGHTHEARTED and clearly NOT financial advice.

Respond ONLY with valid JSON (no markdown fences):
{
  "sign": "<Zodiac Sign>",
  "tagline": "<Company Name> (Incorporated <Month> <Year>)",
  "insight": "<2-3 sentence astrological insight — witty, not serious>"
}`;
}

export function buildDefaultDescriptionsPrompt(data: ProbeData): string {
  const c = data.company;
  const existing = data.description?.desc_thousand_char ?? '';
  const industry = data.industry_segments?.map((s) => s.industry).join(', ') ?? '';

  return `You are a financial content writer specializing in Indian unlisted companies.
Write concise, factual company descriptions. Do NOT fabricate financials or add unverified claims.

Company: ${c.legal_name}
Classification: ${c.classification ?? 'Private Company'}
Industry: ${industry}
Incorporated: ${c.incorporation_date} in ${c.registered_address?.state ?? 'India'}
Existing description: ${existing || 'None provided'}

Generate three descriptions of increasing length.
Respond ONLY with valid JSON (no markdown fences):
{
  "descHundred": "<~100 char one-liner — what the company does>",
  "descFiveHundred": "<~500 char description — business overview>",
  "descThousand": "<~1000 char full description — business, products, operations, market position>"
}`;
}

export function buildDefaultNewsPrompt(data: ProbeData): string {
  const rawName = data.company.legal_name || '';
  const searchName = rawName.replace(/(LIMITED|LTD|PRIVATE|PVT|INC|CORP|LLC)\.?\s*$/i, '').trim();
  return `You are a financial sentiment analysis engine. Evaluate the following news headlines related to the company "${searchName}".
Classify each headline's sentiment strictly as: "Positive", "Negative", or "Neutral". Do not use Bull/Bear terminology.

Return ONLY a valid JSON array of strings corresponding to the sentiments in the exact order of the headlines.
Example response: ["Positive", "Neutral", "Negative"]

Headlines:
{{headlines}}`;
}

// ─── JSON extraction helper ───────────────────────────────────────────────────

/**
 * Strip markdown fences from Gemini's response and parse JSON.
 * Logs the raw response to server console so failures are diagnosable.
 */
function extractJSON<T>(raw: string | undefined | null, context: string): T | null {
  const text = (raw ?? '').trim();
  // Strip various markdown code fence formats
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();
  // Fallback: find first { and last } to extract JSON object
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  const jsonStr = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  try {
    return JSON.parse(jsonStr) as T;
  } catch (e) {
    console.error(`[AIEnrich] ${context} JSON parse failed. Raw (first 500 chars):`, text.substring(0, 500));
    console.error(`[AIEnrich] ${context} Parse error:`, (e as Error).message);
    return null;
  }
}

// ─── SWOT Generator ───────────────────────────────────────────────────────────

export async function generateSWOT(data: ProbeData, customPrompt?: string): Promise<SWOTResult | null> {
  const prompt = resolvePrompt('swot', data, customPrompt);
  try {
    const res = await genai.models.generateContent({
      model: DEEP_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.3,
        maxOutputTokens: 2000,
        // Disable thinking mode — thinking tokens consume the output budget
        // before the JSON response can complete, causing truncation
        thinkingConfig: { thinkingBudget: 0 },
      },
    });
    console.log(`[AIEnrich] SWOT raw response (first 200): ${(res.text ?? '').substring(0, 200)}`);
    const parsed = extractJSON<{ strengths?: string[]; weaknesses?: string[]; opportunities?: string[]; threats?: string[] }>(res.text, 'SWOT');
    if (!parsed) return null;
    return {
      strengths: parsed.strengths ?? [],
      weaknesses: parsed.weaknesses ?? [],
      opportunities: parsed.opportunities ?? [],
      threats: parsed.threats ?? [],
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('[AIEnrich] SWOT API call failed:', err);
    return null;
  }
}

// ─── Astro Insight Generator ──────────────────────────────────────────────────

export async function generateAstroInsight(data: ProbeData, customPrompt?: string): Promise<AstroInsight | null> {
  const prompt = resolvePrompt('astro', data, customPrompt);
  try {
    const res = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.8,
        maxOutputTokens: 600,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });
    console.log(`[AIEnrich] Astro raw (first 200): ${(res.text ?? '').substring(0, 200)}`);
    const parsed = extractJSON<{ sign?: string; tagline?: string; insight?: string }>(res.text, 'Astro');
    if (!parsed) return null;
    return {
      sign: parsed.sign ?? 'Unknown',
      tagline: parsed.tagline ?? '',
      insight: parsed.insight ?? '',
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('[AIEnrich] Astro API call failed:', err);
    return null;
  }
}

// ─── Description Enrichment ───────────────────────────────────────────────────

export async function generateDescriptions(
  data: ProbeData,
  customPrompt?: string
): Promise<{ descHundred: string; descFiveHundred: string; descThousand: string } | null> {
  const prompt = resolvePrompt('descriptions', data, customPrompt);
  try {
    const res = await genai.models.generateContent({
      model: DEEP_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.4,
        maxOutputTokens: 1500,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });
    console.log(`[AIEnrich] Descriptions raw (first 200): ${(res.text ?? '').substring(0, 200)}`);
    const parsed = extractJSON<{ descHundred?: string; descFiveHundred?: string; descThousand?: string }>(res.text, 'Descriptions');
    if (!parsed) return null;
    return {
      descHundred: parsed.descHundred ?? '',
      descFiveHundred: parsed.descFiveHundred ?? '',
      descThousand: parsed.descThousand ?? '',
    };
  } catch (err) {
    console.error('[AIEnrich] Descriptions API call failed:', err);
    return null;
  }
}

// ─── News Generator ───────────────────────────────────────────────────────────

function extractTags(xml: string, tag: string): string[] {
  const regex = new RegExp(`<${tag}>(.*?)</${tag}>`, 'gs');
  const results: string[] = [];
  let match;
  while ((match = regex.exec(xml)) !== null) {
    let content = match[1].replace(/<!\\[CDATA\\[(.*?)\\]\\]>/g, '$1').replace(/<[^>]*>?/gm, '');
    results.push(content.trim());
  }
  return results;
}

export async function generateNews(data: ProbeData, customPrompt?: string): Promise<NewsArticle[] | null> {
  const rawName = data.company.legal_name || '';
  const searchName = rawName.replace(/(LIMITED|LTD|PRIVATE|PVT|INC|CORP|LLC)\.?\s*$/i, '').trim();
  const query = encodeURIComponent(`"${searchName}"`);
  
  const rssUrl = `https://news.google.com/rss/search?q=${query}&hl=en-IN&gl=IN&ceid=IN:en`;
  try {
    const rssRes = await fetch(rssUrl);
    if (!rssRes.ok) return null;
    const xml = await rssRes.text();
    const titles = extractTags(xml, 'title');
    const links = extractTags(xml, 'link');
    const pubDates = extractTags(xml, 'pubDate');

    const startIndex = titles[0]?.includes('Google News') ? 1 : 0;
    const articles: NewsArticle[] = [];
    for (let i = startIndex; i < Math.min(startIndex + 6, titles.length); i++) {
      if (titles[i] && links[i]) {
        articles.push({ title: titles[i], link: links[i], publishedAt: pubDates[i] || new Date().toISOString(), sentiment: 'Neutral' });
      }
    }
    
    if (articles.length === 0) return [];
    
    let prompt = resolvePrompt('news', data, customPrompt);
    const headlinesList = articles.map((a, i) => `[${i}] ${a.title}`).join('\n');
    prompt = prompt.replace('{{headlines}}', headlinesList);

    const res = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } },
    });
    
    const parsed = extractJSON<string[]>(res.text, 'News');
    if (parsed && Array.isArray(parsed)) {
      articles.forEach((a, index) => {
        const s = parsed[index];
        if (s === 'Positive' || s === 'Negative' || s === 'Neutral') a.sentiment = s;
      });
    }
    return articles;
  } catch (err) {
    console.error('[AIEnrich] News generation failed:', err);
    return null;
  }
}

// ─── Full enrichment pipeline ─────────────────────────────────────────────────

export async function runFullEnrichment(data: ProbeData): Promise<AIEnrichmentResult> {
  const result: AIEnrichmentResult = {};
  const [swot, astro, descs, news] = await Promise.allSettled([
    generateSWOT(data),
    generateAstroInsight(data),
    generateDescriptions(data),
    generateNews(data),
  ]);
  if (swot.status === 'fulfilled' && swot.value) result.swot = swot.value;
  if (astro.status === 'fulfilled' && astro.value) result.astro = astro.value;
  if (descs.status === 'fulfilled' && descs.value) {
    result.descHundred = descs.value.descHundred;
    result.descFiveHundred = descs.value.descFiveHundred;
    result.descThousand = descs.value.descThousand;
  }
  if (news.status === 'fulfilled' && news.value) result.news = news.value;
  return result;
}

// ─── IPO Summary Generator ────────────────────────────────────────────────────

export interface IPOSummaryResult {
  ipoStatus: string;
  filingDate: string | null;
  statusContext: string;
  drhpSummary: string;
  keyHighlights: string[];
  watchPoints: string[];
  investorVerdict: string;
  ipoReadinessScore: number;
  sebiUrl?: string | null;
  generatedAt: string;
}

export function buildDefaultIPOPrompt(data: ProbeData): string {
  const context = buildCompanyContext(data);
  const ipoDetails = (data as any).ipo_details ?? null;
  return `You are an IPO research analyst specializing in Indian unlisted companies.
Search the SEBI website (sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpo=yes) and the web to check if "${data.company.legal_name}" has filed a DRHP or RHP with SEBI. Also search for recent news about their IPO status in 2024 and 2025.

Then analyze the company data below and reply ONLY with a JSON object — no markdown, no backticks, no explanation.

${context}
IPO Filing on record: ${ipoDetails ? JSON.stringify(ipoDetails) : 'None'}

Keep drhpSummary under 60 words. Each keyHighlight and watchPoint must be one short sentence.
For sebiUrl: include the direct SEBI filing URL if you found one, otherwise null.

ipoStatus decision rules (pick EXACTLY one):
- "DRHP Filed"        → submitted DRHP to SEBI and it is under review
- "RHP Filed"         → Red Herring Prospectus filed, IPO subscription is open or imminent
- "SEBI Observations" → SEBI has issued official observations on the DRHP
- "SEBI Approved"     → SEBI approved the DRHP but IPO date not yet announced
- "IPO Postponed"     → DRHP was filed AND approved by SEBI, but company has deferred/postponed the listing
- "Listed"            → already trading on NSE/BSE
- "No DRHP"           → ONLY if there is genuinely NO filing of any kind on SEBI records

IMPORTANT: If search results show a filing happened but IPO is on hold/deferred/postponed, use "IPO Postponed" — NOT "No DRHP".

Respond with ONLY this JSON (fill real values):
{"ipoStatus":"No DRHP","filingDate":null,"sebiUrl":null,"statusContext":"one sentence","drhpSummary":"max 60 words","keyHighlights":["point 1","point 2","point 3"],"watchPoints":["risk 1","risk 2","risk 3"],"investorVerdict":"MEDIUM TERM - one sentence","ipoReadinessScore":5}

ipoReadinessScore must be an integer 1-10.`;
}

export async function generateIPO(data: ProbeData, customPrompt?: string): Promise<IPOSummaryResult | null> {
  const prompt = resolvePrompt('ipo', data, customPrompt);
  try {
    const res = await genai.models.generateContent({
      model: DEEP_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.1,
        maxOutputTokens: 800,
        thinkingConfig: { thinkingBudget: 0 },
        // Enable Google Search grounding to fetch real-time SEBI data
        tools: [{ googleSearch: {} }],
      },
    });
    console.log(`[AIEnrich] IPO grounded raw (first 300): ${(res.text ?? '').substring(0, 300)}`);
    const parsed = extractJSON<{
      ipoStatus?: string;
      filingDate?: string | null;
      statusContext?: string;
      drhpSummary?: string;
      keyHighlights?: string[];
      watchPoints?: string[];
      investorVerdict?: string;
      ipoReadinessScore?: number;
      sebiUrl?: string | null;
    }>(res.text, 'IPO');
    if (!parsed) return null;
    const VALID_STATUSES = ['DRHP Filed', 'RHP Filed', 'SEBI Observations', 'SEBI Approved', 'IPO Postponed', 'Listed', 'No DRHP'];
    return {
      ipoStatus:          VALID_STATUSES.includes(parsed.ipoStatus ?? '') ? parsed.ipoStatus! : 'No DRHP',
      filingDate:         parsed.filingDate ?? null,
      statusContext:      parsed.statusContext ?? '',
      drhpSummary:        parsed.drhpSummary ?? '',
      keyHighlights:      Array.isArray(parsed.keyHighlights) ? parsed.keyHighlights : [],
      watchPoints:        Array.isArray(parsed.watchPoints) ? parsed.watchPoints : [],
      investorVerdict:    parsed.investorVerdict ?? '',
      ipoReadinessScore:  Math.min(10, Math.max(1, Number(parsed.ipoReadinessScore) || 5)),
      sebiUrl:            typeof parsed.sebiUrl === 'string' ? parsed.sebiUrl : null,
      generatedAt:        new Date().toISOString(),
    };
  } catch (err) {
    console.error('[AIEnrich] IPO API call failed:', err);
    return null;
  }
}

