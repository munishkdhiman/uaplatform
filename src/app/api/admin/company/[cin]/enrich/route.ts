/**
 * POST /api/admin/company/[cin]/enrich
 * Runs Gemini AI enrichment (SWOT, Astro, Descriptions) and saves to override file.
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getCompanyByCin, saveOverride } from '@/lib/companyDataLoader';
import { runFullEnrichment } from '@/lib/aiEnrichment';

type Params = { cin: string };

export async function POST(_req: NextRequest, { params }: { params: Promise<Params> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  }

  const { cin } = await params;
  const data = getCompanyByCin(cin);
  if (!data) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  console.log(`🤖 Running AI enrichment for ${cin}...`);
  const enrichment = await runFullEnrichment(data);

  // Build the override patch from enrichment results
  const patch: Record<string, unknown> = {};

  if (enrichment.swot) {
    patch.ai_swot = enrichment.swot;
  }
  if (enrichment.astro) {
    patch.ai_astro = enrichment.astro;
  }
  if (enrichment.descHundred || enrichment.descFiveHundred || enrichment.descThousand) {
    patch.description = {
      ...(data.description ?? {}),
      ...(enrichment.descHundred ? { desc_hundred_char: enrichment.descHundred } : {}),
      ...(enrichment.descFiveHundred ? { desc_five_hundred_char: enrichment.descFiveHundred } : {}),
      ...(enrichment.descThousand ? { desc_thousand_char: enrichment.descThousand } : {}),
    };
  }

  saveOverride(cin, patch as never);
  console.log(`✅ AI enrichment saved for ${cin}`);

  return NextResponse.json({
    success: true,
    cin,
    enriched: Object.keys(patch),
    message: `AI enrichment complete for ${data.company.legal_name}`,
  });
}
