/**
 * POST /api/admin/company/[cin]/enrich
 * Body: {
 *   sections?: ('swot'|'astro'|'descriptions'|'news')[],  // which sections to enrich (default: all)
 *   prompts?: {                                     // optional custom prompt overrides
 *     swot?: string;
 *     astro?: string;
 *     descriptions?: string;
 *     news?: string;
 *   }
 * }
 * GET /api/admin/company/[cin]/enrich
 * Returns the default prompt templates for each section (so admin can preview/edit before running).
 */
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { getCompanyByCin } from '@/lib/companyDataLoader';
import fs from 'fs';
import path from 'path';
import {
  generateSWOT,
  generateAstroInsight,
  generateDescriptions,
  generateNews,
  generateIPO,
  buildDefaultSWOTPrompt,
  buildDefaultAstroPrompt,
  buildDefaultDescriptionsPrompt,
  buildDefaultNewsPrompt,
  buildDefaultIPOPrompt,
} from '@/lib/aiEnrichment';

type Params = { cin: string };

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === 'admin' ? session : null;
}

/** GET — return default prompts for the admin to preview/edit */
export async function GET(_req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  const data = getCompanyByCin(cin);
  if (!data) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  return NextResponse.json({
    cin,
    prompts: {
      swot: buildDefaultSWOTPrompt(data),
      astro: buildDefaultAstroPrompt(data),
      descriptions: buildDefaultDescriptionsPrompt(data),
      news: buildDefaultNewsPrompt(data),
      ipo: buildDefaultIPOPrompt(data),
    },
  });
}

/** POST — run enrichment, optionally with custom prompts */
export async function POST(req: NextRequest, { params }: { params: Promise<Params> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });
  const { cin } = await params;

  const data = getCompanyByCin(cin);
  if (!data) return NextResponse.json({ error: `Company ${cin} not found` }, { status: 404 });

  let body: {
    sections?: ('swot' | 'astro' | 'descriptions' | 'news' | 'ipo')[];
    prompts?: { swot?: string; astro?: string; descriptions?: string; news?: string; ipo?: string };
  } = {};
  try {
    body = await req.json();
  } catch { /* no body — run all sections */ }

  const sections = body.sections ?? ['swot', 'astro', 'descriptions', 'news', 'ipo'];
  const customPrompts = body.prompts ?? {};

  console.log(`🤖 AI enrichment for ${cin} — sections: ${sections.join(', ')}`);

  const patch: Record<string, unknown> = {};
  const enriched: string[] = [];
  const errors: Record<string, string> = {};

  await Promise.all(
    sections.map(async (section) => {
      if (section === 'swot') {
        const result = await generateSWOT(data, customPrompts.swot);
        if (result) { patch.ai_swot = result; enriched.push('ai_swot'); }
        else errors.swot = 'SWOT generation failed';
      }
      if (section === 'astro') {
        const result = await generateAstroInsight(data, customPrompts.astro);
        if (result) { patch.ai_astro = result; enriched.push('ai_astro'); }
        else errors.astro = 'Astro generation failed';
      }
      if (section === 'descriptions') {
        const result = await generateDescriptions(data, customPrompts.descriptions);
        if (result) {
          patch.description = {
            ...(data.description ?? {}),
            desc_hundred_char: result.descHundred,
            desc_five_hundred_char: result.descFiveHundred,
            desc_thousand_char: result.descThousand,
          };
          enriched.push('description');
        } else errors.descriptions = 'Description generation failed';
      }
      if (section === 'news') {
        const result = await generateNews(data, customPrompts.news);
        if (result) { patch.ai_news = result; enriched.push('ai_news'); }
        else errors.news = 'News generation failed or no news found';
      }
      if (section === 'ipo') {
        const result = await generateIPO(data, customPrompts.ipo);
        if (result) { patch.ai_ipo = result; enriched.push('ai_ipo'); }
        else errors.ipo = 'IPO summary generation failed';
      }
    })
  );

  if (Object.keys(patch).length > 0) {
    // Atomic write: read current override, replace AI fields directly (NO deepMerge for these)
    const overridesDir = path.join(process.cwd(), 'data', 'overrides');
    if (!fs.existsSync(overridesDir)) fs.mkdirSync(overridesDir, { recursive: true });
    const overrideFile = path.join(overridesDir, `${cin}.json`);
    let current: Record<string, unknown> = {};
    if (fs.existsSync(overrideFile)) {
      try { current = JSON.parse(fs.readFileSync(overrideFile, 'utf-8')); } catch { /* start fresh */ }
    }
    // Replace each AI field atomically — never deep-merge arrays
    for (const [key, value] of Object.entries(patch)) {
      current[key] = value;
    }
    fs.writeFileSync(overrideFile, JSON.stringify(current, null, 2), 'utf-8');
    console.log(`✅ Atomic-saved: ${enriched.join(', ')} for ${cin}`);
    // Revalidate CDP immediately
    revalidatePath(`/company/${cin}`);
  }

  return NextResponse.json({
    success: enriched.length > 0,
    cin,
    enriched,
    errors: Object.keys(errors).length > 0 ? errors : undefined,
    message: enriched.length > 0
      ? `AI enrichment complete: ${enriched.join(', ')}`
      : 'All enrichment sections failed. Check API key and company data.',
  });
}
