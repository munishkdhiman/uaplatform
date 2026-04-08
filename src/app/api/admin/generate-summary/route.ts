/**
 * POST /api/admin/generate-summary
 * Body: { cin: string }
 * Generates AI summary for a single company using Gemini.
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getStoredCompanyData } from '@/lib/probeClient';
import { generateCompanySummary, saveSummary } from '@/lib/aiSummaryGenerator';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { cin } = await req.json();
  if (!cin || typeof cin !== 'string') {
    return NextResponse.json({ error: 'CIN required' }, { status: 400 });
  }

  const data = getStoredCompanyData(cin);
  if (!data) {
    return NextResponse.json({ error: 'Company not pulled yet. Pull data first.' }, { status: 404 });
  }

  console.log(`🤖 Generating AI summary for ${cin}...`);
  const result = await generateCompanySummary(data);

  if (!result.success || !result.summary) {
    console.error(`❌ AI summary failed for ${cin}:`, result.error);
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  saveSummary(cin, result.summary);
  console.log(`✅ AI summary saved for ${cin}`);

  return NextResponse.json({
    success: true,
    cin,
    summary: result.summary,
  });
}
