/**
 * DELETE /api/admin/delete-company?cin=<CIN>
 * Removes company JSON and summary files + override file.
 * Using query param because Next.js App Router DELETE requests
 * don't support req.json() reliably in all environments.
 */
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { deleteCompanyData } from '@/lib/probeClient';
import { deleteOverride } from '@/lib/companyDataLoader';

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  // Read CIN from query param (body not reliably available on DELETE in App Router)
  const cin = req.nextUrl.searchParams.get('cin');
  if (!cin) {
    return NextResponse.json({ error: 'CIN query param required' }, { status: 400 });
  }

  // Delete raw data files
  deleteCompanyData(cin);
  // Also delete any admin overrides
  try { deleteOverride(cin); } catch { /* override may not exist */ }

  console.log(`🗑️ Deleted company data + override: ${cin}`);
  revalidatePath('/admin');
  revalidatePath(`/company/${cin}`);

  return NextResponse.json({ success: true, message: `Deleted ${cin} and its overrides` });
}
