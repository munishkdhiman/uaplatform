/**
 * UA Platform — Gemini AI Client (SERVER ONLY)
 * Never import this from client components — GEMINI_API_KEY stays server-side.
 */
import { GoogleGenAI } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  console.warn('⚠️  GEMINI_API_KEY not set. AI features will be unavailable.');
}

export const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? 'missing' });

/** Flash-lite: low latency — chatbot (using 2.5-flash as 2.0-flash-lite deprecated) */
export const CHAT_MODEL = 'gemini-2.5-flash';

/** Flash: balanced quality + speed — summaries, astro, indicators */
export const SMART_MODEL = 'gemini-2.5-flash';

/** 2.5 Flash: high-quality — SWOT, descriptions, batch enrichment */
export const DEEP_MODEL = 'gemini-2.5-flash';

/** Common safety config: allow financial discussions */
export const SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
] as const;
