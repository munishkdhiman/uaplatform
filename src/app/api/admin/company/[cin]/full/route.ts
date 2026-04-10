/**
 * GET  /api/admin/company/[cin]/full
 * Returns the full merged ProbeData (Probe base + override applied) and the raw Probe base.
 * Used by the JSON editor to show the complete live data and compute diffs.
 *
 * POST /api/admin/company/[cin]/full
 * Body: full edited ProbeData JSON.
 * Computes a top-level diff against the Probe base and saves only changed fields as override.
 */
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';
import type { ProbeRoot } from '@/lib/probeTypes';
import { loadOverride, saveOverride } from '@/lib/companyDataLoader';

type Params = { cin: string };

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === 'admin' ? session : null;
}

/** Load raw Probe base data (no overrides applied). */
function loadProbeBase(cin: string): ProbeRoot | null {
  const dirs = [
    path.join(process.cwd(), 'data', 'companies'),
    path.join(process.cwd(), 'src', 'data'),
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) =>
      f.endsWith('.json') && !f.includes('_summary') && !f.includes('overrides')
    );
    for (const file of files) {
      try {
        const raw = fs.readFileSync(path.join(dir, file), 'utf-8');
        const parsed = JSON.parse(raw) as ProbeRoot;
        if (parsed?.data?.company?.cin === cin) return parsed;
      } catch { /* skip */ }
    }
  }
  return null;
}

/** Compute top-level diff: only keys where edited differs from base are included. */
function computeTopLevelDiff(
  base: Record<string, unknown>,
  edited: Record<string, unknown>
): Record<string, unknown> {
  const diff: Record<string, unknown> = {};
  const allKeys = new Set([...Object.keys(base), ...Object.keys(edited)]);
  for (const key of allKeys) {
    if (JSON.stringify(base[key]) !== JSON.stringify(edited[key])) {
      diff[key] = edited[key];
    }
  }
  return diff;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  const probeRoot = loadProbeBase(cin);
  if (!probeRoot) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  const probeBase = probeRoot.data;
  const override = loadOverride(cin);

  // Deep merge override on top for the "live" view
  function deepMerge<T>(base: T, over: Partial<T>): T {
    if (!over || typeof over !== 'object' || Array.isArray(over)) return base;
    const result = { ...base };
    for (const key of Object.keys(over) as (keyof T)[]) {
      const ov = over[key];
      if (ov != null) {
        if (typeof ov === 'object' && !Array.isArray(ov) && typeof result[key] === 'object' && result[key] != null) {
          result[key] = deepMerge(result[key], ov as Partial<T[keyof T]>) as T[keyof T];
        } else {
          result[key] = ov as T[keyof T];
        }
      }
    }
    return result;
  }

  const mergedData = Object.keys(override).length > 0
    ? deepMerge(probeBase, override)
    : probeBase;

  return NextResponse.json({
    cin,
    mergedData,          // Full merged ProbeData (what the CDP sees)
    probeBase,           // Raw Probe base (for diff computation)
    currentOverride: override,
    hasOverride: Object.keys(override).length > 0,
    probeMetadata: probeRoot.metadata,
  });
}

export async function POST(req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  const probeRoot = loadProbeBase(cin);
  if (!probeRoot) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  let editedData: Record<string, unknown>;
  try {
    editedData = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const probeBase = probeRoot.data as unknown as Record<string, unknown>;

  // Compute only the fields that changed (top-level diff)
  const diff = computeTopLevelDiff(probeBase, editedData);

  if (Object.keys(diff).length === 0) {
    return NextResponse.json({ success: true, cin, changed: 0, message: 'No changes detected.' });
  }

  saveOverride(cin, diff as never);
  console.log(`✏️ JSON editor saved ${Object.keys(diff).length} changed field(s) for ${cin}`);

  // Revalidate CDP so admin changes are immediately live
  revalidatePath(`/company/${cin}`);

  return NextResponse.json({
    success: true,
    cin,
    changed: Object.keys(diff).length,
    changedKeys: Object.keys(diff),
    message: `Saved ${Object.keys(diff).length} changed field group(s) as override.`,
  });
}
