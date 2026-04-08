/**
 * Probe42 API Client — Server-side only
 * Fetches comprehensive company details from the Probe Pro Sandbox API.
 */
import fs from 'fs';
import path from 'path';
import type { ProbeRoot } from './probeTypes';

const PROBE_KEY = process.env.PROBE_KEY ?? '';
const BASE_URL = 'https://api.probe42.in/probe_pro_sandbox/companies';
const API_VERSION = '1.3';

/** Resolve the data/companies directory at project root */
function getCompaniesDir(): string {
  return path.join(process.cwd(), 'data', 'companies');
}

/**
 * Fetch comprehensive details for a single company from Probe42 API.
 */
export async function fetchCompanyFromProbe(cin: string): Promise<{
  success: boolean;
  data?: ProbeRoot;
  error?: string;
}> {
  if (!PROBE_KEY) {
    return { success: false, error: 'PROBE_KEY not configured in .env.local' };
  }

  try {
    const url = `${BASE_URL}/${cin}/comprehensive-details`;
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'x-api-key': PROBE_KEY,
        'Accept': 'application/json',
        'x-api-version': API_VERSION,
      },
      signal: AbortSignal.timeout(30000), // 30s timeout
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => 'Unknown error');
      return {
        success: false,
        error: `API returned ${res.status}: ${errorText.substring(0, 200)}`,
      };
    }

    const data = await res.json() as ProbeRoot;

    // Validate basic structure
    if (!data?.data?.company?.cin) {
      return { success: false, error: 'Invalid API response: missing company.cin' };
    }

    return { success: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown fetch error';
    return { success: false, error: message };
  }
}

/**
 * Save raw Probe API response to data/companies/{cin}.json
 */
export function saveCompanyData(cin: string, data: ProbeRoot): void {
  const dir = getCompaniesDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filePath = path.join(dir, `${cin}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

/**
 * Delete company data files (JSON + summary)
 */
export function deleteCompanyData(cin: string): void {
  const dir = getCompaniesDir();
  const jsonPath = path.join(dir, `${cin}.json`);
  const summaryPath = path.join(dir, `${cin}_summary.json`);
  if (fs.existsSync(jsonPath)) fs.unlinkSync(jsonPath);
  if (fs.existsSync(summaryPath)) fs.unlinkSync(summaryPath);
}

/**
 * Get list of all CINs that have been pulled (have a .json file)
 */
export function getStoredCompanyCins(): string[] {
  const dir = getCompaniesDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json') && !f.includes('_summary'))
    .map((f) => f.replace('.json', ''));
}

/**
 * Check if a company has an AI summary
 */
export function hasSummary(cin: string): boolean {
  const dir = getCompaniesDir();
  return fs.existsSync(path.join(dir, `${cin}_summary.json`));
}

/**
 * Get the raw Probe data for a company from the local file
 */
export function getStoredCompanyData(cin: string): ProbeRoot | null {
  const dir = getCompaniesDir();
  const filePath = path.join(dir, `${cin}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as ProbeRoot;
  } catch {
    return null;
  }
}

/**
 * Get file stats for a company data file
 */
export function getCompanyFileInfo(cin: string): {
  exists: boolean;
  size: number;
  lastModified: string | null;
  hasSummary: boolean;
} {
  const dir = getCompaniesDir();
  const filePath = path.join(dir, `${cin}.json`);
  const summaryPath = path.join(dir, `${cin}_summary.json`);

  if (!fs.existsSync(filePath)) {
    return { exists: false, size: 0, lastModified: null, hasSummary: false };
  }

  const stats = fs.statSync(filePath);
  return {
    exists: true,
    size: stats.size,
    lastModified: stats.mtime.toISOString(),
    hasSummary: fs.existsSync(summaryPath),
  };
}

/**
 * Read CIN list from data/CIN Number.txt
 */
export function getCinList(): string[] {
  const filePath = path.join(process.cwd(), 'data', 'CIN Number.txt');
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf-8');
  return content
    .split('\n')
    .map((line) => line.replace(/\r/g, '').trim())
    .filter((line) => line.length > 5 && line !== 'CIN Number')
    .map((line) => line.replace(/\s*-\s*$/, '')); // strip trailing dash
}
