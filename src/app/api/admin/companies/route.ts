/**
 * GET /api/admin/companies
 * Returns list of all CINs from the master list with their pull/summary status.
 */
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getCinList, getCompanyFileInfo, getStoredCompanyData } from '@/lib/probeClient';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const cinList = getCinList();
  const companies = cinList.map((cin) => {
    const info = getCompanyFileInfo(cin);
    let name: string | null = null;
    let classification: string | null = null;

    if (info.exists) {
      const data = getStoredCompanyData(cin);
      if (data) {
        name = data.data.company.legal_name;
        classification = data.data.company.classification;
      }
    }

    return {
      cin,
      name,
      classification,
      ...info,
    };
  });

  const pulled = companies.filter((c) => c.exists).length;
  const summaries = companies.filter((c) => c.hasSummary).length;

  return NextResponse.json({
    total: companies.length,
    pulled,
    pending: companies.length - pulled,
    summaries,
    companies,
  });
}
