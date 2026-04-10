/**
 * Server-side company data loader.
 * Dynamically reads company JSON files from data/companies/ and src/data/.
 * This module must ONLY be imported from server components / API routes.
 */
import fs from 'fs';
import path from 'path';
import type { ProbeRoot, ProbeData } from './probeTypes';

// ─── Override Storage ─────────────────────────────────────────────────────────

function getOverridesDir(): string {
  return path.join(process.cwd(), 'data', 'overrides');
}

/**
 * Deep-merge override on top of base object (override wins, non-destructively).
 */
function deepMerge<T>(base: T, override: Partial<T>): T {
  if (!override || typeof override !== 'object' || Array.isArray(override)) return base;
  const result = { ...base };
  for (const key of Object.keys(override) as (keyof T)[]) {
    const ov = override[key];
    if (ov !== null && ov !== undefined) {
      if (
        typeof ov === 'object' &&
        !Array.isArray(ov) &&
        typeof result[key] === 'object' &&
        result[key] !== null
      ) {
        result[key] = deepMerge(result[key], ov as Partial<T[keyof T]>) as T[keyof T];
      } else {
        result[key] = ov as T[keyof T];
      }
    }
  }
  return result;
}

/**
 * Load the manual override patch for a CIN (returns {} if none exists).
 */
export function loadOverride(cin: string): Partial<ProbeData> {
  const dir = getOverridesDir();
  const filePath = path.join(dir, `${cin}.json`);
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<ProbeData>;
  } catch {
    return {};
  }
}

/**
 * Save a manual override patch for a CIN.
 * Merges onto existing override rather than replacing it entirely.
 */
export function saveOverride(cin: string, patch: Partial<ProbeData>): void {
  const dir = getOverridesDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const existing = loadOverride(cin);
  const merged = deepMerge(existing, patch);
  fs.writeFileSync(path.join(dir, `${cin}.json`), JSON.stringify(merged, null, 2), 'utf-8');
}

/**
 * Delete an override file (reset to Probe data).
 */
export function deleteOverride(cin: string): void {
  const filePath = path.join(getOverridesDir(), `${cin}.json`);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

/**
 * Check if a CIN has a manual override file.
 */
export function hasOverride(cin: string): boolean {
  return fs.existsSync(path.join(getOverridesDir(), `${cin}.json`));
}

/**
 * Load all company data from the filesystem.
 */
export function loadCompanyRegistry(): ProbeRoot[] {
  const companies: ProbeRoot[] = [];

  // 1. Load from data/companies/ (pulled from Probe API)
  const dynamicDir = path.join(process.cwd(), 'data', 'companies');
  if (fs.existsSync(dynamicDir)) {
    const files = fs.readdirSync(dynamicDir).filter((f) => f.endsWith('.json') && !f.includes('_summary'));
    for (const file of files) {
      try {
        const raw = fs.readFileSync(path.join(dynamicDir, file), 'utf-8');
        const parsed = JSON.parse(raw) as ProbeRoot;
        if (parsed?.data?.company?.cin) {
          companies.push(parsed);
        }
      } catch {
        // Skip invalid files
      }
    }
  }

  // 2. Load legacy src/data/ files (backward compat with Phase 4 data)
  const legacyDir = path.join(process.cwd(), 'src', 'data');
  if (fs.existsSync(legacyDir)) {
    const legacyFiles = fs.readdirSync(legacyDir).filter(
      (f) => f.endsWith('.json') && (f.startsWith('company_') || f === 'mockProbeData.json')
    );
    for (const file of legacyFiles) {
      try {
        const raw = fs.readFileSync(path.join(legacyDir, file), 'utf-8');
        const parsed = JSON.parse(raw) as ProbeRoot;
        if (parsed?.data?.company?.cin) {
          const alreadyLoaded = companies.some((c) => c.data.company.cin === parsed.data.company.cin);
          if (!alreadyLoaded) {
            companies.push(parsed);
          }
        }
      } catch {
        // Skip invalid files
      }
    }
  }

  return companies;
}

/**
 * Get a single company's ProbeData by CIN.
 * Merges manual overrides on top of Probe data (overrides win).
 */
export function getCompanyByCin(cin: string): ProbeData | null {
  const registry = loadCompanyRegistry();
  for (const root of registry) {
    if (root?.data?.company?.cin === cin) {
      const override = loadOverride(cin);
      if (Object.keys(override).length === 0) return root.data;
      return deepMerge(root.data, override);
    }
  }
  return null;
}

// Re-export the alias for backward compat
export const getCompanyByCinFromFS = getCompanyByCin;

// ─── Discover Page Data Helpers ──────────────────────────────────────────────

export interface NewsItem {
  cin: string;
  companyName: string;
  title: string;
  link: string;
  publishedAt: string;
  sentiment: string;
}

/** Returns the latest N news items across all companies that have ai_news set. */
export function getLatestNews(limit = 6): NewsItem[] {
  const registry = loadCompanyRegistry();
  const items: NewsItem[] = [];
  for (const root of registry) {
    const d = root?.data;
    if (!d?.company?.cin) continue;
    const override = loadOverride(d.company.cin);
    const news: { title: string; link: string; publishedAt: string; sentiment: string }[] =
      (override as any).ai_news ?? d.ai_news ?? [];
    for (const n of news) {
      items.push({ cin: d.company.cin, companyName: d.company.legal_name, ...n });
    }
  }
  return items
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, limit);
}

export interface IPOPipelineItem {
  cin: string;
  name: string;
  sector: string | null;
  ipoStatus: string;
  filingDate: string | null;
  ipoReadinessScore: number;
  sebiUrl: string | null;
}

/** Returns companies with a non-trivial IPO status from ai_ipo overrides. */
export function getIPOPipeline(limit = 6): IPOPipelineItem[] {
  const registry = loadCompanyRegistry();
  const items: IPOPipelineItem[] = [];
  const noFilingStatuses = ['No DRHP', 'Not Filed', 'Unknown', ''];
  for (const root of registry) {
    const d = root?.data;
    if (!d?.company?.cin) continue;
    const override = loadOverride(d.company.cin);
    const ipo = (override as any).ai_ipo ?? null;
    if (!ipo || noFilingStatuses.includes(ipo.ipoStatus ?? '')) continue;
    items.push({
      cin: d.company.cin,
      name: d.company.legal_name,
      sector: d.company.classification,
      ipoStatus: ipo.ipoStatus ?? 'Filed',
      filingDate: ipo.filingDate ?? null,
      ipoReadinessScore: ipo.ipoReadinessScore ?? 0,
      sebiUrl: ipo.sebiUrl ?? null,
    });
  }
  return items.slice(0, limit);
}

export type OwnershipClass = 'promoter-heavy' | 'balanced' | 'widely-held' | 'unknown';

export interface OwnershipRow {
  cin: string;
  name: string;
  sector: string | null;
  ownershipClass: OwnershipClass;
  promoterPct: number | null;
}

/** Derives promoter % from shareholdings cap table and classifies ownership. */
export function getOwnershipData(): OwnershipRow[] {
  const registry = loadCompanyRegistry();
  return registry
    .filter((r) => r?.data?.company?.cin)
    .map((root) => {
      const d = root.data;
      const cin = d.company.cin;
      const name = d.company.legal_name;
      const sector = d.company.classification;

      // Get latest year of shareholdings
      const sh = d.shareholdings ?? [];
      if (!sh.length) return { cin, name, sector, ownershipClass: 'unknown' as OwnershipClass, promoterPct: null };

      const years = [...new Set(sh.map((s) => s.financial_year))].sort().reverse();
      const latestYear = years[0];
      const latestSh = sh.filter((s) => s.financial_year === latestYear);

      // Sum promoter %
      const promoterRows = latestSh.filter((s) =>
        s.shareholders?.toLowerCase().includes('promoter')
      );
      const promoterPct = promoterRows.reduce(
        (sum, s) => sum + (s.total_percentage_of_shares ?? 0),
        0
      );

      let ownershipClass: OwnershipClass = 'unknown';
      if (promoterPct > 75) ownershipClass = 'promoter-heavy';
      else if (promoterPct >= 25) ownershipClass = 'balanced';
      else if (promoterPct > 0) ownershipClass = 'widely-held';

      return { cin, name, sector, ownershipClass, promoterPct: promoterPct || null };
    });
}


// ─── Formatting helpers (duplicated from probeMapper to avoid circular deps) ─

function fmtIndianNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_00_00_000) return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`;
  if (abs >= 1_000) return `${sign}₹${abs.toLocaleString('en-IN')}`;
  return `${sign}₹${abs}`;
}

function fmtDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export interface CompanyListItem {
  cin: string;
  legalName: string;
  status: string | null;
  efilingStatus: string | null;
  classification: string | null;
  incorporationDate: string;
  paidUpCapital: string;
  state: string | null;
  city: string | null;
  activeCompliance: string | null;
}

/**
 * Get all companies as a list for directory/search.
 */
export function getAllCompanies(): CompanyListItem[] {
  const registry = loadCompanyRegistry();
  return registry
    .filter((r) => r?.data?.company?.cin)
    .map((r) => {
      const c = r.data.company;
      return {
        cin: c.cin,
        legalName: c.legal_name,
        status: c.status ?? null,
        efilingStatus: c.efiling_status ?? null,
        classification: c.classification ?? null,
        incorporationDate: fmtDate(c.incorporation_date),
        paidUpCapital: fmtIndianNumber(c.paid_up_capital),
        state: c.registered_address?.state ?? null,
        city: c.registered_address?.city ?? null,
        activeCompliance: c.active_compliance ?? null,
      };
    });
}

// ─── Screener Data ────────────────────────────────────────────────────────────

export interface ScreenerRow {
  cin: string;
  name: string;
  sector: string;
  status: string;
  compliance: string;
  state: string;
  incorporationDate: string;
  paidUpCapitalRaw: number;
  paidUpCapital: string;
  revenueRaw: number;
  revenue: string;
  patRaw: number;
  pat: string;
  netMargin: number | null;
  ebitdaMargin: number | null;
  roe: number | null;
  roce: number | null;
  debtEquity: number | null;
  currentRatio: number | null;
  revenueGrowth: number | null;
  interestCoverage: number | null;
  probeScore: number | null;
  latestYear: string | null;
  employeeCount: string | null;
  bureauDefaults: boolean | null;
  pendingCases: boolean | null;
}

/**
 * Extract rich screener data from all loaded companies.
 */
export function getScreenerData(): ScreenerRow[] {
  const registry = loadCompanyRegistry();
  return registry
    .filter((r) => r?.data?.company?.cin)
    .map((r) => {
      const c = r.data.company;
      const d = r.data;
      const ki = d.key_indicators;

      // Find latest standalone financials
      const standalones = (d.financials ?? [])
        .filter((f) => f.nature?.toUpperCase() === 'STANDALONE')
        .sort((a, b) => new Date(b.year).getTime() - new Date(a.year).getTime());
      const latest = standalones[0];
      const ratios = latest?.ratios;
      const pnl = latest?.pnl?.lineItems;

      const revenueRaw = pnl?.net_revenue ?? 0;
      const patRaw = pnl?.profit_after_tax ?? 0;

      // Probe financial score
      const scores = d.probe_financial_score;
      const probeScore = scores?.length ? scores[0].overall_financial_score : null;

      // Sector from classification or industry segments
      let sector = c.classification ?? 'Unknown';
      if (d.industry_segments?.length) {
        sector = d.industry_segments[0].industry ?? sector;
      }

      return {
        cin: c.cin,
        name: c.legal_name,
        sector,
        status: c.status ?? 'Unknown',
        compliance: c.active_compliance ?? 'Unknown',
        state: c.registered_address?.state ?? 'Unknown',
        incorporationDate: c.incorporation_date ?? '',
        paidUpCapitalRaw: c.paid_up_capital ?? 0,
        paidUpCapital: fmtIndianNumber(c.paid_up_capital),
        revenueRaw,
        revenue: fmtIndianNumber(revenueRaw || null),
        patRaw,
        pat: fmtIndianNumber(patRaw || null),
        netMargin: ratios?.net_margin ?? null,
        ebitdaMargin: ratios?.ebitda_margin ?? null,
        roe: ratios?.return_on_equity ?? null,
        roce: ratios?.return_on_capital_employed ?? null,
        debtEquity: ratios?.debt_by_equity ?? null,
        currentRatio: ratios?.current_ratio ?? null,
        revenueGrowth: ratios?.revenue_growth ?? null,
        interestCoverage: ratios?.interest_coverage_ratio ?? null,
        probeScore,
        latestYear: latest?.year ?? null,
        employeeCount: ki?.employee_count ?? null,
        bureauDefaults: ki?.bureau_defaults ?? null,
        pendingCases: ki?.pending_cases_filed_against_this_corporate ?? null,
      };
    });
}
