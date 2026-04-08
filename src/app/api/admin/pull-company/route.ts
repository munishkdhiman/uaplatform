/**
 * POST /api/admin/pull-company
 * Body: { cin: string, force?: boolean }
 * Pulls a single company from the Probe42 API and saves to data/companies/.
 * If a manual override exists, warns the admin unless force=true.
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { fetchCompanyFromProbe, saveCompanyData } from '@/lib/probeClient';
import { hasOverride } from '@/lib/companyDataLoader';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { cin, force } = await req.json();
  if (!cin || typeof cin !== 'string') {
    return NextResponse.json({ error: 'CIN required' }, { status: 400 });
  }

  // Re-pull protection: warn if override exists
  const overrideExists = hasOverride(cin);
  if (overrideExists && !force) {
    return NextResponse.json({
      success: false,
      warning: true,
      overrideExists: true,
      message: `⚠️ Manual overrides exist for ${cin}. Re-pulling Probe data will NOT erase overrides (they merge on top). Send { force: true } to proceed.`,
    }, { status: 409 });
  }

  console.log(`📥 Admin pulling company: ${cin}${overrideExists ? ' [override preserved]' : ''}`);
  const result = await fetchCompanyFromProbe(cin);

  if (!result.success || !result.data) {
    console.error(`❌ Failed to pull ${cin}:`, result.error);
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  saveCompanyData(cin, result.data);
  const companyName = result.data.data.company.legal_name;
  console.log(`✅ Pulled and saved: ${companyName} (${cin})`);

  return NextResponse.json({
    success: true,
    cin,
    companyName,
    overridePreserved: overrideExists,
    message: `Successfully pulled ${companyName}${overrideExists ? ' — manual overrides preserved on top' : ''}`,
  });
}

