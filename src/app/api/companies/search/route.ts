import { NextRequest, NextResponse } from 'next/server';
import { getAllCompanies } from '@/lib/companyDataLoader';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.toLowerCase() ?? '';
  if (q.length < 2) {
    return NextResponse.json({ companies: [] });
  }

  const all = getAllCompanies();
  const filtered = all.filter(
    (c) =>
      c.legalName.toLowerCase().includes(q) ||
      c.cin.toLowerCase().includes(q) ||
      (c.classification?.toLowerCase().includes(q) ?? false)
  ).slice(0, 8);

  return NextResponse.json({
    companies: filtered.map((c) => ({
      name: c.legalName,
      cin: c.cin,
      sector: c.classification ?? 'Unknown',
    })),
  });
}
