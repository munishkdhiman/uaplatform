/**
 * GET  /api/admin/prompts  — load global AI prompt templates
 * POST /api/admin/prompts  — save global AI prompt templates (applies to ALL companies)
 *
 * Prompts are stored in data/ai-prompts.json.
 * Each prompt template uses {{context}} as a placeholder that gets filled
 * with live company data at generation time.
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';
import {
  buildDefaultSWOTPrompt,
  buildDefaultAstroPrompt,
  buildDefaultDescriptionsPrompt,
} from '@/lib/aiEnrichment';

const PROMPTS_FILE = path.join(process.cwd(), 'data', 'ai-prompts.json');

export interface GlobalPrompts {
  swot: string;
  astro: string;
  descriptions: string;
  updatedAt?: string;
}

function loadGlobalPrompts(): GlobalPrompts | null {
  if (!fs.existsSync(PROMPTS_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(PROMPTS_FILE, 'utf-8')) as GlobalPrompts;
  } catch {
    return null;
  }
}

function saveGlobalPrompts(prompts: GlobalPrompts): void {
  const dir = path.dirname(PROMPTS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(PROMPTS_FILE, JSON.stringify(prompts, null, 2), 'utf-8');
}

async function requireAdmin() {
  const session = await auth();
  return session?.user?.role === 'admin' ? session : null;
}

export async function GET(_req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });

  const saved = loadGlobalPrompts();
  const isCustom = saved !== null;

  // Return saved prompts, or indicate defaults are in use (no sample company needed)
  return NextResponse.json({
    isCustom,
    updatedAt: saved?.updatedAt,
    prompts: saved ?? {
      swot: '[Default — open any company edit page to see the live default prompt with company context]',
      astro: '[Default — open any company edit page to see the live default prompt with company context]',
      descriptions: '[Default — open any company edit page to see the live default prompt with company context]',
    },
  });
}

export async function POST(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });

  let body: Partial<GlobalPrompts>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const existing = loadGlobalPrompts() ?? {} as GlobalPrompts;
  const updated: GlobalPrompts = {
    swot: body.swot ?? existing.swot,
    astro: body.astro ?? existing.astro,
    descriptions: body.descriptions ?? existing.descriptions,
    updatedAt: new Date().toISOString(),
  };

  // Validate all three are present
  if (!updated.swot || !updated.astro || !updated.descriptions) {
    return NextResponse.json({ error: 'All three prompt templates are required (swot, astro, descriptions)' }, { status: 400 });
  }

  saveGlobalPrompts(updated);
  console.log('✏️ Global AI prompts updated');

  return NextResponse.json({
    success: true,
    updatedAt: updated.updatedAt,
    message: 'Global prompt templates saved — all future AI generations will use these prompts.',
  });
}

export async function DELETE(_req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Admin required' }, { status: 403 });

  if (fs.existsSync(PROMPTS_FILE)) {
    fs.unlinkSync(PROMPTS_FILE);
    console.log('🗑️ Global AI prompts reset to defaults');
  }

  return NextResponse.json({
    success: true,
    message: 'Global prompts cleared — system will use built-in defaults.',
  });
}

// Exported for use in aiEnrichment.ts
export { loadGlobalPrompts, buildDefaultSWOTPrompt, buildDefaultAstroPrompt, buildDefaultDescriptionsPrompt };
