import type {
  ProbeData,
  ProbeSignatory,
  ProbeFinancialYear,
  ProbeShareholding,
  ProbeShareholdingSummary,
  ProbeShareholdersMoreThan5,
  ProbeDirectorShareholding,
  ProbeCharge,
  ProbeKeyIndicators,
} from './probeTypes';

// ─── Indian Number Formatting ─────────────────────────────────────────────────

/**
 * Formats a raw number (in Rupees) to Indian Lakhs/Crores display.
 * e.g. 46000000 → "₹4.60 Cr" | 150000 → "₹1.50 L" | 999 → "₹999"
 */
export function formatIndianNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${abs.toLocaleString('en-IN')}`;
  }
  return `${sign}₹${abs}`;
}

/**
 * Formats a number as a plain Indian-style string (no currency symbol).
 */
export function formatIndianNumberRaw(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const formatted = formatIndianNumber(value);
  return formatted.replace('₹', '').trim();
}

/**
 * Formats a percentage ratio to 2 decimal places.
 */
export function formatRatio(value: number | null | undefined, suffix = '%'): string {
  if (value === null || value === undefined) return '—';
  return `${value.toFixed(2)}${suffix}`;
}

/**
 * Formats a date string "YYYY-MM-DD" to "DD MMM YYYY".
 */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

// ─── CompanyListItem type (used by client components) ─────────────────────────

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

// ─── Identity Bar Mapper ──────────────────────────────────────────────────────

export interface IdentityBarData {
  cin: string;
  legalName: string;
  status: string | null;
  efilingStatus: string | null;
  activeCompliance: string | null;
  classification: string | null;
  website: string | null;
  hasWebsite: boolean;
  lei: string | null;
  leiStatus: string | null;
  pan: string | null;
  email: string | null;
  incorporationDate: string;
  lastAgmDate: string;
  lastFilingDate: string;
  registeredAddress: string;
  paidUpCapital: string;
  sumOfCharges: number;
}

export function mapIdentityBar(data: ProbeData): IdentityBarData {
  const c = data.company;
  const addr = c.registered_address;
  const addrStr = [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.pincode]
    .filter(Boolean)
    .join(', ');

  return {
    cin: c.cin,
    legalName: c.legal_name,
    status: c.status,
    efilingStatus: c.efiling_status,
    activeCompliance: c.active_compliance,
    classification: c.classification,
    website: c.website,
    hasWebsite: !!c.website,
    lei: c.lei?.number ?? null,
    leiStatus: c.lei?.status ?? null,
    pan: c.pan,
    email: c.email,
    incorporationDate: formatDate(c.incorporation_date),
    lastAgmDate: formatDate(c.last_agm_date),
    lastFilingDate: formatDate(c.last_filing_date),
    registeredAddress: addrStr,
    paidUpCapital: formatIndianNumber(c.paid_up_capital),
    sumOfCharges: c.sum_of_charges ?? 0,
  };
}

// ─── Management Team Mapper ───────────────────────────────────────────────────

export interface DirectorCard {
  name: string;
  designation: string | null;
  din: string | null;
  dinStatus: string | null;
  pan: string | null;
  gender: string | null;
  age: number | null;
  nationality: string | null;
  dateOfAppointment: string;
  dateOfCessation: string | null;
  isActive: boolean;
  initials: string;
}

export function mapManagementTeam(signatories: ProbeSignatory[]): {
  active: DirectorCard[];
  past: DirectorCard[];
} {
  const toCard = (s: ProbeSignatory): DirectorCard => ({
    name: s.name,
    designation: s.designation,
    din: s.din,
    dinStatus: s.din_status,
    pan: s.pan,
    gender: s.gender,
    age: s.age,
    nationality: s.nationality,
    dateOfAppointment: formatDate(s.date_of_appointment_for_current_designation || s.date_of_appointment),
    dateOfCessation: s.date_of_cessation ? formatDate(s.date_of_cessation) : null,
    isActive: !s.date_of_cessation,
    initials: s.name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase(),
  });

  const all = signatories.map(toCard);
  return {
    active: all.filter((d) => d.isActive),
    past: all.filter((d) => !d.isActive),
  };
}

// ─── Key Highlights Mapper ────────────────────────────────────────────────────

export interface Highlight {
  type: 'pro' | 'con' | 'neutral';
  text: string;
}

export function mapKeyHighlights(ki: ProbeKeyIndicators): Highlight[] {
  const highlights: Highlight[] = [];

  if (ki.revenue) highlights.push({ type: 'neutral', text: `Revenue: ${ki.revenue}` });
  if (ki.profit) {
    const isPositive = !ki.profit.toLowerCase().includes('loss');
    highlights.push({ type: isPositive ? 'pro' : 'con', text: `Profit: ${ki.profit}` });
  }
  if (ki.bureau_defaults === false) highlights.push({ type: 'pro', text: 'No bureau defaults' });
  if (ki.bureau_defaults === true) highlights.push({ type: 'con', text: 'Bureau defaults on record' });
  if (ki.pending_cases_filed_against_this_corporate === false)
    highlights.push({ type: 'pro', text: 'No pending legal cases' });
  if (ki.pending_cases_filed_against_this_corporate === true)
    highlights.push({ type: 'con', text: 'Pending legal cases filed' });
  if (ki.gst_filing_delay) highlights.push({ type: 'con', text: `GST filing delay: ${ki.gst_filing_delay}` });
  if (ki.epf_payment_delay) highlights.push({ type: 'con', text: `EPF payment delay: ${ki.epf_payment_delay}` });
  if (ki.employee_count) highlights.push({ type: 'neutral', text: `Employees: ${ki.employee_count}` });

  return highlights;
}

// ─── Financials Mapper ────────────────────────────────────────────────────────

export type FinancialNature = 'STANDALONE' | 'CONSOLIDATED';

export function getFilteredFinancials(
  financials: ProbeFinancialYear[],
  nature: FinancialNature = 'STANDALONE'
): ProbeFinancialYear[] {
  return financials
    .filter((f) => f.nature.toUpperCase() === nature)
    .sort((a, b) => new Date(b.year).getTime() - new Date(a.year).getTime())
    .slice(0, 5);
}

export function hasConsolidated(financials: ProbeFinancialYear[]): boolean {
  return financials.some((f) => f.nature.toUpperCase() === 'CONSOLIDATED');
}

export interface PnLRow {
  label: string;
  key: keyof ProbeFinancialYear['pnl']['lineItems'];
  bold?: boolean;
  isProfit?: boolean;
}

export const PNL_ROWS: PnLRow[] = [
  { label: 'Net Revenue', key: 'net_revenue', bold: true },
  { label: 'Total Operating Cost', key: 'total_other_expenses' },
  { label: 'Operating Profit / (Loss)', key: 'operating_profit', bold: true, isProfit: true },
  { label: 'Other Income', key: 'other_income' },
  { label: 'Depreciation', key: 'depreciation' },
  { label: 'Profit Before Tax', key: 'profit_before_tax', bold: true, isProfit: true },
  { label: 'Income Tax', key: 'income_tax' },
  { label: 'Profit After Tax (PAT)', key: 'profit_after_tax', bold: true, isProfit: true },
];

export interface BSRow {
  label: string;
  section: 'assets' | 'liabilities' | 'subtotal';
  key: string;
  bold?: boolean;
  isAlert?: boolean;
}

export const BS_ASSET_ROWS: BSRow[] = [
  { label: 'Non-Current Investments', section: 'assets', key: 'noncurrent_investments' },
  { label: 'Net Fixed Assets', section: 'subtotal', key: 'net_fixed_assets' },
  { label: 'Total Non-Current Assets', section: 'subtotal', key: 'total_other_non_current_assets' },
  { label: 'Cash & Bank Balances', section: 'assets', key: 'cash_and_bank_balances' },
  { label: 'Trade Receivables', section: 'assets', key: 'trade_receivables' },
  { label: 'Total Current Assets', section: 'subtotal', key: 'total_current_assets', bold: true },
  { label: 'Total Assets', section: 'assets', key: 'given_assets_total', bold: true },
];

export const BS_LIABILITY_ROWS: BSRow[] = [
  { label: 'Share Capital', section: 'liabilities', key: 'share_capital' },
  { label: 'Reserves & Surplus', section: 'liabilities', key: 'reserves_and_surplus', isAlert: true },
  { label: 'Total Equity', section: 'subtotal', key: 'total_equity', bold: true },
  { label: 'Long-Term Borrowings', section: 'liabilities', key: 'long_term_borrowings' },
  { label: 'Deferred Tax (Net)', section: 'liabilities', key: 'deferred_tax_liabilities_net' },
  { label: 'Total Non-Current Liabilities', section: 'subtotal', key: 'total_non_current_liabilities' },
  { label: 'Short-Term Borrowings', section: 'liabilities', key: 'short_term_borrowings' },
  { label: 'Trade Payables', section: 'liabilities', key: 'trade_payables' },
  { label: 'Total Current Liabilities', section: 'subtotal', key: 'total_current_liabilities' },
  { label: 'Total Debt', section: 'subtotal', key: 'total_debt', bold: true },
];

export function getBSValue(year: ProbeFinancialYear, row: BSRow): number | null {
  if (row.section === 'assets') {
    return (year.bs.assets as unknown as Record<string, number | null>)[row.key] ?? null;
  }
  if (row.section === 'liabilities') {
    return (year.bs.liabilities as unknown as Record<string, number | null>)[row.key] ?? null;
  }
  return (year.bs.subTotals as unknown as Record<string, number | null>)[row.key] ?? null;
}

export function hasNegativeReserves(financials: ProbeFinancialYear[], nature: FinancialNature): boolean {
  const latest = getFilteredFinancials(financials, nature)[0];
  if (!latest) return false;
  const reserves = latest.bs.liabilities.reserves_and_surplus;
  return reserves !== null && reserves < 0;
}

// ─── Shareholding Mapper ──────────────────────────────────────────────────────

export interface PieSegment {
  label: string;
  percentage: number;
  color: string;
}

export interface ShareholdingSummaryMapped {
  totalEquityShares: number;
  totalPreferenceShares: number;
  promoterCount: number | null;
  publicCount: number | null;
  totalHolders: number | null;
  year: string;
  pieData: PieSegment[];
}

export function mapShareholdingSummary(
  summaries: ProbeShareholdingSummary[]
): ShareholdingSummaryMapped | null {
  if (!summaries || summaries.length === 0) return null;
  const latest = summaries.sort((a, b) => Number(b.year) - Number(a.year))[0];

  const promoterEquity = 51; // derive from shareholdings[] if needed
  const publicEquity = 49;

  return {
    totalEquityShares: latest.total_equity_shares,
    totalPreferenceShares: latest.total_preference_shares,
    promoterCount: latest.promoter,
    publicCount: latest.public,
    totalHolders: latest.total,
    year: latest.financial_year,
    pieData: [
      { label: 'Promoter', percentage: promoterEquity, color: '#6366f1' },
      { label: 'Public / Others', percentage: publicEquity, color: '#f59e0b' },
    ],
  };
}

export interface ShareholdingBreakdownRow {
  shareholder: string;
  category: string;
  indian: number;
  bodyCorporate: number;
  total: number;
  totalPct: number | null;
}

export function mapShareholdingBreakdown(shareholdings: ProbeShareholding[]): ShareholdingBreakdownRow[] {
  if (!shareholdings || shareholdings.length === 0) return [];
  // Get the latest year
  const years = [...new Set(shareholdings.map((s) => s.financial_year))].sort().reverse();
  const latestYear = years[0];
  const latest = shareholdings.filter((s) => s.financial_year === latestYear);

  return latest.map((s) => ({
    shareholder: s.shareholders,
    category: s.category,
    indian: s.indian_held_no_of_shares,
    bodyCorporate: s.body_corporate_held_no_of_shares,
    total: s.total_no_of_shares,
    totalPct: s.total_percentage_of_shares,
  }));
}

export interface MajorHolder {
  name: string;
  type: 'Company' | 'Individual' | 'LLP' | 'Other';
  percentage: number;
  shares: number;
  isDirector?: boolean;
}

export function mapMajorHolders(
  moreThan5: ProbeShareholdersMoreThan5[],
  directorShareholdings: ProbeDirectorShareholding[]
): MajorHolder[] {
  if (!moreThan5 || moreThan5.length === 0) return [];
  const latest = moreThan5.sort((a, b) =>
    new Date(b.financial_year).getTime() - new Date(a.financial_year).getTime()
  )[0];

  const directorNames = new Set(directorShareholdings.map((d) => d.full_name.toLowerCase()));

  const holders: MajorHolder[] = [];

  latest.company.forEach((h) => holders.push({ name: h.name, type: 'Company', percentage: h.shareholding_percentage, shares: h.no_of_shares }));
  latest.individual.forEach((h) => holders.push({ name: h.name, type: 'Individual', percentage: h.shareholding_percentage, shares: h.no_of_shares, isDirector: directorNames.has(h.name.toLowerCase()) }));
  latest.llp.forEach((h) => holders.push({ name: h.name, type: 'LLP', percentage: h.shareholding_percentage, shares: h.no_of_shares }));
  latest.others.forEach((h) => holders.push({ name: h.name, type: 'Other', percentage: h.shareholding_percentage, shares: h.no_of_shares }));

  return holders.sort((a, b) => b.percentage - a.percentage);
}

// ─── Charges Mapper ───────────────────────────────────────────────────────────

export interface ChargesData {
  hasCharges: boolean;
  totalExposure: number;
  totalExposureFormatted: string;
  openCount: number;
  charges: ProbeCharge[];
}

export function mapCharges(
  sumOfCharges: number,
  chargeSequence: ProbeCharge[],
  openCharges: ProbeCharge[]
): ChargesData {
  const all = [...chargeSequence, ...openCharges];
  const hasCharges = sumOfCharges > 0 || all.length > 0;
  return {
    hasCharges,
    totalExposure: sumOfCharges,
    totalExposureFormatted: formatIndianNumber(sumOfCharges),
    openCount: openCharges.length,
    charges: all,
  };
}
