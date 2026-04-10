/**
 * GET  /api/admin/company/[cin]/indicative-price
 *   Returns the current indicative price (from override, or resolves fresh).
 *
 * POST /api/admin/company/[cin]/indicative-price
 *   Body: { price?: number, refresh?: boolean }
 *   - price provided: save as admin_manual override
 *   - refresh: true: re-run resolution pipeline (inhouse → gemini → allotment)
 *   Returns the resolved/saved IndicativePrice.
 */
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { getCompanyByCin, loadOverride } from '@/lib/companyDataLoader';
import { resolveIndicativePrice } from '@/lib/indicativePrice';
import type { IndicativePrice } from '@/lib/probeTypes';
import fs from 'fs';
import path from 'path';

type Params = { cin: string };

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === 'admin' ? session : null;
}

/**
 * Write indicative_price directly into the override file without deep-merging.
 * Deep-merge would keep stale fields from the old price object.
 */
function writeIndicativePriceToOverride(cin: string, ip: IndicativePrice): void {
  const overridesDir = path.join(process.cwd(), 'data', 'overrides');
  if (!fs.existsSync(overridesDir)) fs.mkdirSync(overridesDir, { recursive: true });

  const overrideFile = path.join(overridesDir, `${cin}.json`);
  let current: Record<string, unknown> = {};
  if (fs.existsSync(overrideFile)) {
    try {
      current = JSON.parse(fs.readFileSync(overrideFile, 'utf-8'));
    } catch { /* start fresh */ }
  }

  // Replace indicative_price entirely (not deep-merged — it must be atomic)
  current.indicative_price = ip;
  fs.writeFileSync(overrideFile, JSON.stringify(current, null, 2), 'utf-8');
}

export async function GET(_req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  const data = getCompanyByCin(cin);
  if (!data) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  // Return existing indicative price if already in override
  const existing = data.indicative_price;
  if (existing) {
    return NextResponse.json({ cin, indicativePrice: existing, source: 'cached' });
  }

  // Otherwise resolve fresh (without saving — it's just a preview)
  const resolved = await resolveIndicativePrice(data, { skipGemini: false });
  return NextResponse.json({ cin, indicativePrice: resolved, source: 'resolved' });
}

export async function POST(req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  const data = getCompanyByCin(cin);
  if (!data) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  let body: { price?: number; refresh?: boolean } = {};
  try { body = await req.json(); } catch { /* no body */ }

  let indicativePrice: IndicativePrice;

  if (body.price != null) {
    // Admin manually entered a price → highest priority
    indicativePrice = {
      price: Number(body.price),
      currency: 'INR',
      source: 'admin_manual',
      sourceLabel: 'Admin Override',
      fetchedAt: new Date().toISOString(),
      note: 'Manually set by admin',
    };
  } else if (body.refresh) {
    // Re-run full resolution pipeline
    indicativePrice = await resolveIndicativePrice(data);
  } else {
    return NextResponse.json({ error: 'Provide { price } or { refresh: true }' }, { status: 400 });
  }

  // Write directly (atomic replace, not deep-merge)
  writeIndicativePriceToOverride(cin, indicativePrice);
  console.log(`💰 Indicative price saved for ${cin}: ₹${indicativePrice.price} (${indicativePrice.source})`);

  // Tell Next.js to re-render the CDP page immediately
  revalidatePath(`/company/${cin}`);

  return NextResponse.json({
    success: true,
    cin,
    indicativePrice,
  });
}
