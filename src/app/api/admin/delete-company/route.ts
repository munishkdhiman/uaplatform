/**
 * DELETE /api/admin/delete-company
 * Body: { cin: string }
 * Removes company JSON and summary files.
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { deleteCompanyData } from '@/lib/probeClient';

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { cin } = await req.json();
  if (!cin || typeof cin !== 'string') {
    return NextResponse.json({ error: 'CIN required' }, { status: 400 });
  }

  deleteCompanyData(cin);
  console.log(`🗑️ Deleted company data: ${cin}`);

  return NextResponse.json({ success: true, message: `Deleted data for ${cin}` });
}
