/**
 * Indicative Price Resolution Engine
 *
 * Priority chain:
 *   1. Latest in-house trade price  (data/trades/<CIN>.json, newest by date)
 *   2. Gemini scrape of Unlistedzone / Planify
 *   3. Securities allotment premium proxy  (face_value + premium from latest allotment)
 *   4. Manually entered price via edit form (stored in override file)
 */

import fs from 'fs';
import path from 'path';
import type { ProbeData, IndicativePrice } from './probeTypes';
import { genai, SMART_MODEL } from './gemini';

const TRADES_DIR = path.join(process.cwd(), 'data', 'trades');

// ─── Priority 1: In-house trades ─────────────────────────────────────────────

interface InhouseTrade {
  cin: string;
  price: number;
  date: string;   // ISO date string
  qty?: number;
  notes?: string;
}

export function getLatestInhouseTrade(cin: string): InhouseTrade | null {
  const file = path.join(TRADES_DIR, `${cin}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const trades = JSON.parse(fs.readFileSync(file, 'utf-8')) as InhouseTrade[];
    if (!Array.isArray(trades) || trades.length === 0) return null;
    // Sort by date descending, return latest
    return trades.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  } catch {
    return null;
  }
}

export function saveInhouseTrade(trade: InhouseTrade): void {
  if (!fs.existsSync(TRADES_DIR)) fs.mkdirSync(TRADES_DIR, { recursive: true });
  const file = path.join(TRADES_DIR, `${trade.cin}.json`);
  const existing: InhouseTrade[] = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf-8'))
    : [];
  existing.push(trade);
  fs.writeFileSync(file, JSON.stringify(existing, null, 2), 'utf-8');
}

// ─── Priority 2: Gemini scrape ───────────────────────────────────────────────

async function scrapeViaGemini(data: ProbeData): Promise<number | null> {
  const c = data.company;
  const prompt = `You are a financial data agent for Indian unlisted shares.

Search your knowledge for the current indicative market price of this company's shares on platforms like Unlistedzone, Planify, UnlistedArena, or similar Indian unlisted share trading platforms:

Company: ${c.legal_name}
CIN: ${c.cin}
Paid-up Capital: ₹${(c.paid_up_capital ?? 0).toLocaleString('en-IN')}
Incorporated: ${c.incorporation_date ?? 'Unknown'}

If you find a price, respond ONLY with a JSON object:
{"price": <number in INR per share, e.g. 245.50>, "source": "<platform name>", "note": "<brief context>"}

If you cannot find a price, respond ONLY with:
{"price": null, "source": null, "note": "Price not found in available data"}

Do NOT include markdown or any other text.`;

  try {
    const res = await genai.models.generateContent({
      model: SMART_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.1, maxOutputTokens: 200 },
    });
    const raw = (res.text ?? '').replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(raw);
    return parsed.price != null && typeof parsed.price === 'number' ? parsed.price : null;
  } catch (e) {
    console.warn('Gemini price scrape failed:', e);
    return null;
  }
}

// ─── Priority 3: Securities allotment proxy ───────────────────────────────────

function getAllotmentProxy(data: ProbeData): number | null {
  const allotments = data.securities_allotment as unknown as Array<Record<string, unknown>> | undefined;
  if (!allotments || allotments.length === 0) return null;

  // Sort by date descending (latest first)
  const sorted = [...allotments].sort((a, b) => {
    const da = a.date ? new Date(a.date as string).getTime() : 0;
    const db = b.date ? new Date(b.date as string).getTime() : 0;
    return db - da;
  });

  for (const allot of sorted) {
    // price_per_share is face_value + premium
    if (allot.price_per_share != null && Number(allot.price_per_share) > 0) {
      return Number(allot.price_per_share);
    }
    // OR compute from face_value + premium
    const fv = Number(allot.face_value ?? 0);
    const prem = Number(allot.premium ?? 0);
    if (fv > 0) return fv + prem;
  }
  return null;
}

// ─── Main resolver ────────────────────────────────────────────────────────────

export async function resolveIndicativePrice(
  data: ProbeData,
  options: { skipGemini?: boolean } = {}
): Promise<IndicativePrice> {
  const cin = data.company.cin;

  // Priority 1: In-house trade
  const trade = getLatestInhouseTrade(cin);
  if (trade) {
    return {
      price: trade.price,
      currency: 'INR',
      source: 'inhouse_trade',
      sourceLabel: `In-house Trade (${new Date(trade.date).toLocaleDateString('en-IN')})`,
      fetchedAt: new Date().toISOString(),
      note: trade.notes,
    };
  }

  // Priority 2: Gemini scrape
  if (!options.skipGemini) {
    const scraped = await scrapeViaGemini(data);
    if (scraped != null) {
      return {
        price: scraped,
        currency: 'INR',
        source: 'gemini_scrape',
        sourceLabel: 'Market (Unlistedzone / Planify)',
        fetchedAt: new Date().toISOString(),
        note: 'Scraped via AI from unlisted market platforms. Not a guaranteed quote.',
      };
    }
  }

  // Priority 3: Allotment proxy
  const allotmentPrice = getAllotmentProxy(data);
  if (allotmentPrice != null) {
    return {
      price: allotmentPrice,
      currency: 'INR',
      source: 'allotment_proxy',
      sourceLabel: 'Allotment Price (Proxy)',
      fetchedAt: new Date().toISOString(),
      note: 'Based on last securities allotment price. May not reflect current market.',
    };
  }

  // No price found
  return {
    price: null,
    currency: 'INR',
    source: 'allotment_proxy',
    sourceLabel: 'Not Available',
    fetchedAt: new Date().toISOString(),
    note: 'No price data available from any source.',
  };
}

// ─── Format helpers ───────────────────────────────────────────────────────────

export function formatIndicativePrice(ip: IndicativePrice | undefined | null): string {
  if (!ip || ip.price == null) return '—';
  return `₹${ip.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function priceSourceColor(source: IndicativePrice['source']): string {
  switch (source) {
    case 'admin_manual':   return 'var(--color-primary)';
    case 'inhouse_trade':  return 'var(--color-success)';
    case 'gemini_scrape':  return 'var(--color-accent)';
    case 'allotment_proxy':return 'var(--color-warning)';
    default:               return 'var(--color-slate)';
  }
}
