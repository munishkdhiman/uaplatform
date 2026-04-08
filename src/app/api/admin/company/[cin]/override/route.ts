/**
 * GET  /api/admin/company/[cin]/override — load current override
 * POST /api/admin/company/[cin]/override — save patch
 * DELETE /api/admin/company/[cin]/override — clear override (reset to Probe data)
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { loadOverride, saveOverride, deleteOverride } from '@/lib/companyDataLoader';
import { getCompanyByCin } from '@/lib/companyDataLoader';

type Params = { cin: string };

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') return null;
  return session;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;
  const override = loadOverride(cin);
  return NextResponse.json({ cin, override });
}

export async function POST(req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  let patch: Record<string, unknown>;
  try {
    patch = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Validate company exists
  const baseData = getCompanyByCin(cin);
  if (!baseData) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  saveOverride(cin, patch as never);
  console.log(`✏️ Admin saved override for ${cin}`);
  return NextResponse.json({ success: true, cin, message: 'Override saved' });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;
  deleteOverride(cin);
  console.log(`🗑️ Admin cleared override for ${cin}`);
  return NextResponse.json({ success: true, cin, message: 'Override cleared' });
}
