'use client';
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { ScreenerRow } from '@/lib/companyDataLoader';
import styles from './ScreenerContent.module.css';

type SortField =
  | 'name' | 'revenueRaw' | 'patRaw' | 'netMargin'
  | 'ebitdaMargin' | 'roe' | 'roce' | 'debtEquity'
  | 'currentRatio' | 'revenueGrowth' | 'probeScore'
  | 'paidUpCapitalRaw' | 'interestCoverage';
type SortDir = 'asc' | 'desc';

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'probeScore',       label: 'Probe Score' },
  { value: 'revenueRaw',       label: 'Revenue' },
  { value: 'patRaw',           label: 'Net Profit' },
  { value: 'netMargin',        label: 'Net Margin' },
  { value: 'ebitdaMargin',     label: 'EBITDA Margin' },
  { value: 'roe',              label: 'ROE' },
  { value: 'roce',             label: 'ROCE' },
  { value: 'debtEquity',       label: 'Debt / Equity' },
  { value: 'revenueGrowth',    label: 'Revenue Growth' },
  { value: 'paidUpCapitalRaw', label: 'Paid-up Capital' },
  { value: 'name',             label: 'Company Name' },
];

const IPO_OPTIONS = ['DRHP Filed', 'RHP Filed', 'SEBI Observations', 'No DRHP'];

interface Filters {
  search: string;
  sectors: string[];
  states: string[];
  ipoStatuses: string[];
  compliance: string;
  minRevenue: string;
  maxRevenue: string;
  minMargin: string;
  maxMargin: string;
  minRoe: string;
  maxRoe: string;
  minDebt: string;
  maxDebt: string;
  minProbe: string;
  bureauDefaults: string;
  pendingCases: string;
  sortField: SortField;
  sortDir: SortDir;
}

const DEFAULT: Filters = {
  search: '', sectors: [], states: [], ipoStatuses: [], compliance: 'All',
  minRevenue: '', maxRevenue: '', minMargin: '', maxMargin: '',
  minRoe: '', maxRoe: '', minDebt: '', maxDebt: '',
  minProbe: '', bureauDefaults: 'All', pendingCases: 'All',
  sortField: 'revenueRaw', sortDir: 'desc',
};

interface Props { data: ScreenerRow[] }

export function ScreenerContent({ data }: Props) {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<Filters>(DEFAULT);

  useEffect(() => {
    if (!searchParams) return;
    
    const fin = searchParams.get('fin');
    const ipo = searchParams.get('ipo');
    const sec = searchParams.get('sector');
    const reg = searchParams.get('reg');

    setFilters(prev => {
      const next = { ...prev };
      let changed = false;

      if (sec && !next.sectors.includes(sec)) {
        next.sectors = [sec];
        changed = true;
      }

      if (ipo === 'filed') {
        next.ipoStatuses = ['DRHP Filed', 'RHP Filed', 'SEBI Observations'];
        changed = true;
      }

      if (reg === 'compliant') {
        next.compliance = 'Yes';
        changed = true;
      } else if (reg === 'no-defaults') {
        next.bureauDefaults = 'No';
        changed = true;
      } else if (reg === 'pending-cases') {
        next.pendingCases = 'Yes';
        changed = true;
      }

      if (fin === 'profitable' || fin === 'profitable-growth') { next.minMargin = '0.01'; changed = true; }
      if (fin === 'top-revenue') { next.sortField = 'revenueRaw'; next.sortDir = 'desc'; changed = true; }
      if (fin === 'zero-debt') { next.maxDebt = '0'; changed = true; }
      if (fin === 'high-roe') { next.minRoe = '15'; changed = true; }
      if (fin === 'low-de') { next.maxDebt = '0.5'; changed = true; }

      return changed ? next : prev;
    });
  }, [searchParams]);

  const sectors  = useMemo(() => [...new Set(data.map(c => c.sector))].sort(), [data]);
  const states   = useMemo(() => [...new Set(data.map(c => c.state).filter(Boolean))].sort(), [data]);

  function set<K extends keyof Filters>(key: K, val: Filters[K]) {
    setFilters(f => ({ ...f, [key]: val }));
  }

  function toggleArr(key: 'sectors' | 'states' | 'ipoStatuses', val: string) {
    setFilters(f => ({
      ...f,
      [key]: (f[key] as string[]).includes(val)
        ? (f[key] as string[]).filter(x => x !== val)
        : [...(f[key] as string[]), val],
    }));
  }

  const filtered = useMemo(() => {
    let r = [...data];
    if (filters.search.trim().length >= 2) {
      const q = filters.search.toLowerCase();
      r = r.filter(c => c.name.toLowerCase().includes(q) || c.cin.toLowerCase().includes(q) || c.sector.toLowerCase().includes(q));
    }
    if (filters.sectors.length)     r = r.filter(c => filters.sectors.includes(c.sector));
    if (filters.states.length)      r = r.filter(c => filters.states.includes(c.state));
    if (filters.compliance !== 'All') r = r.filter(c => c.compliance === filters.compliance);
    if (filters.bureauDefaults === 'No')  r = r.filter(c => c.bureauDefaults !== true);
    if (filters.bureauDefaults === 'Yes') r = r.filter(c => c.bureauDefaults === true);
    if (filters.pendingCases === 'No')    r = r.filter(c => c.pendingCases !== true);
    if (filters.pendingCases === 'Yes')   r = r.filter(c => c.pendingCases === true);
    const cr = (v: string) => parseFloat(v) * 1_00_00_000;
    if (filters.minRevenue) r = r.filter(c => c.revenueRaw >= cr(filters.minRevenue));
    if (filters.maxRevenue) r = r.filter(c => c.revenueRaw <= cr(filters.maxRevenue));
    if (filters.minMargin)  r = r.filter(c => c.netMargin !== null && c.netMargin >= parseFloat(filters.minMargin));
    if (filters.maxMargin)  r = r.filter(c => c.netMargin !== null && c.netMargin <= parseFloat(filters.maxMargin));
    if (filters.minRoe)     r = r.filter(c => c.roe !== null && c.roe >= parseFloat(filters.minRoe));
    if (filters.maxRoe)     r = r.filter(c => c.roe !== null && c.roe <= parseFloat(filters.maxRoe));
    if (filters.minDebt)    r = r.filter(c => c.debtEquity !== null && c.debtEquity >= parseFloat(filters.minDebt));
    if (filters.maxDebt)    r = r.filter(c => c.debtEquity !== null && c.debtEquity <= parseFloat(filters.maxDebt));
    if (filters.minProbe)   r = r.filter(c => c.probeScore !== null && c.probeScore >= parseFloat(filters.minProbe));
    r.sort((a, b) => {
      const av = a[filters.sortField], bv = b[filters.sortField];
      if (av === null && bv === null) return 0;
      if (av === null) return 1; if (bv === null) return -1;
      if (typeof av === 'string' && typeof bv === 'string')
        return filters.sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      return filters.sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return r;
  }, [data, filters]);

  function toggleSort(f: SortField) {
    setFilters(p => ({
      ...p, sortField: f,
      sortDir: p.sortField === f ? (p.sortDir === 'asc' ? 'desc' : 'asc') : (f === 'name' ? 'asc' : 'desc'),
    }));
  }

  const fmt = (v: number | null, s = '%') => v === null ? '—' : `${v.toFixed(1)}${s}`;
  const clr = (v: number | null, higher = true) => {
    if (v === null) return '';
    return higher ? (v > 0 ? styles.positive : v < 0 ? styles.negative : '') : (v < 1 ? styles.positive : v > 2 ? styles.negative : '');
  };
  const arrow = (f: SortField) => (
    <span className={`${styles.sortIcon} ${filters.sortField === f ? styles.sortActive : ''}`}>
      {filters.sortField === f ? (filters.sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  );

  const activeCount = [
    filters.sectors.length, filters.states.length, filters.ipoStatuses.length,
    filters.compliance !== 'All', filters.bureauDefaults !== 'All', filters.pendingCases !== 'All',
    filters.minRevenue || filters.maxRevenue, filters.minMargin || filters.maxMargin,
    filters.minRoe || filters.maxRoe, filters.minDebt || filters.maxDebt, filters.minProbe,
  ].filter(Boolean).length;

  return (
    <div className={styles.page}>

      {/* ══ PAGE HEADER ══ */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Stock Screener</h1>
        <p className={styles.pageDesc}>Filter and compare Unlisted Indian companies by sector, financials, compliance, and IPO readiness.</p>
      </div>

      {/* ══ FILTER STRIP ══ */}
      <div className={styles.filterStrip}>

        {/* Row 1: Search + Sort + Reset */}
        <div className={styles.filterTopRow}>
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              id="screener-search"
              className={styles.searchInput}
              type="text"
              placeholder="Search company, CIN, sector..."
              value={filters.search}
              onChange={e => set('search', e.target.value)}
            />
            {filters.search && <button className={styles.searchClear} onClick={() => set('search', '')}>✕</button>}
          </div>

          <div className={styles.sortRow}>
            <select className={styles.sortSelect} value={filters.sortField} onChange={e => set('sortField', e.target.value as SortField)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button className={styles.sortDirBtn} onClick={() => set('sortDir', filters.sortDir === 'asc' ? 'desc' : 'asc')}>
              {filters.sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
            </button>
            {activeCount > 0 && (
              <button className={styles.resetBtn} onClick={() => setFilters(DEFAULT)}>Reset all ({activeCount})</button>
            )}
          </div>
        </div>

        {/* Row 2: All inline filters */}
        <div className={styles.filterRow}>

          {/* Sector chips */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Sector</span>
            <div className={styles.chips}>
              {sectors.map(s => (
                <button key={s} className={`${styles.chip} ${filters.sectors.includes(s) ? styles.chipActive : ''}`} onClick={() => toggleArr('sectors', s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterDivider} />

          {/* IPO status multi-check */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>IPO Status</span>
            <div className={styles.checkList}>
              {IPO_OPTIONS.map(o => (
                <label key={o} className={styles.checkItem}>
                  <input
                    type="checkbox"
                    className={styles.checkInput}
                    checked={filters.ipoStatuses.includes(o)}
                    onChange={() => toggleArr('ipoStatuses', o)}
                  />
                  {o}
                </label>
              ))}
            </div>
          </div>

          <div className={styles.filterDivider} />

          {/* State chips (multi) */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>State</span>
            <div className={styles.chips} style={{ maxWidth: '200px' }}>
              {states.map(s => (
                <button key={s} className={`${styles.chip} ${filters.states.includes(s) ? styles.chipActive : ''}`} onClick={() => toggleArr('states', s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterDivider} />

          {/* Financial ranges */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Financial Ratios</span>
            <div className={styles.rangeStack}>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Revenue (₹Cr)</span>
                <div className={styles.rangeRow}>
                  <input className={styles.rangeInput} type="number" placeholder="Min" value={filters.minRevenue} onChange={e => set('minRevenue', e.target.value)} />
                  <span className={styles.rangeSep}>–</span>
                  <input className={styles.rangeInput} type="number" placeholder="Max" value={filters.maxRevenue} onChange={e => set('maxRevenue', e.target.value)} />
                </div>
              </div>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Net Margin (%)</span>
                <div className={styles.rangeRow}>
                  <input className={styles.rangeInput} type="number" placeholder="Min" value={filters.minMargin} onChange={e => set('minMargin', e.target.value)} />
                  <span className={styles.rangeSep}>–</span>
                  <input className={styles.rangeInput} type="number" placeholder="Max" value={filters.maxMargin} onChange={e => set('maxMargin', e.target.value)} />
                </div>
              </div>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>ROE (%)</span>
                <div className={styles.rangeRow}>
                  <input className={styles.rangeInput} type="number" placeholder="Min" value={filters.minRoe} onChange={e => set('minRoe', e.target.value)} />
                  <span className={styles.rangeSep}>–</span>
                  <input className={styles.rangeInput} type="number" placeholder="Max" value={filters.maxRoe} onChange={e => set('maxRoe', e.target.value)} />
                </div>
              </div>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Debt / Equity (x)</span>
                <div className={styles.rangeRow}>
                  <input className={styles.rangeInput} type="number" placeholder="Min" value={filters.minDebt} onChange={e => set('minDebt', e.target.value)} />
                  <span className={styles.rangeSep}>–</span>
                  <input className={styles.rangeInput} type="number" placeholder="Max" value={filters.maxDebt} onChange={e => set('maxDebt', e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.filterDivider} />

          {/* Quality filters */}
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Quality Filters</span>
            <div className={styles.rangeStack}>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Min Probe Score</span>
                <input className={styles.rangeInput} style={{ width: '100%' }} type="number" min="0" max="10" step="0.5" placeholder="e.g. 6" value={filters.minProbe} onChange={e => set('minProbe', e.target.value)} />
              </div>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Bureau Defaults</span>
                <div className={styles.toggleGroup}>
                  {[['All', 'Any'], ['No', 'Clean'], ['Yes', 'Has Defaults']] .map(([v, l]) => (
                    <button key={v} className={`${styles.toggleChip} ${filters.bureauDefaults === v ? styles.toggleChipActive : ''}`} onClick={() => set('bureauDefaults', v)}>{l}</button>
                  ))}
                </div>
              </div>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Legal Cases</span>
                <div className={styles.toggleGroup}>
                  {[['All', 'Any'], ['No', 'No Cases'], ['Yes', 'Has Cases']].map(([v, l]) => (
                    <button key={v} className={`${styles.toggleChip} ${filters.pendingCases === v ? styles.toggleChipActive : ''}`} onClick={() => set('pendingCases', v)}>{l}</button>
                  ))}
                </div>
              </div>
              <div className={styles.rangeItem}>
                <span className={styles.rangeItemLabel}>Compliance</span>
                <div className={styles.toggleGroup}>
                  {['All', 'ACTIVE compliant', 'ACTIVE non-compliant'].map(v => (
                    <button key={v} className={`${styles.toggleChip} ${filters.compliance === v ? styles.toggleChipActive : ''}`} onClick={() => set('compliance', v)}>
                      {v === 'All' ? 'Any' : v === 'ACTIVE compliant' ? 'Compliant' : 'Non-Compliant'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Results count */}
      <p className={styles.subtitle}>
        Showing <strong>{filtered.length}</strong> of <strong>{data.length}</strong> companies
        {activeCount > 0 && <span className={styles.activeNote}> · {activeCount} filter{activeCount > 1 ? 's' : ''} active</span>}
      </p>

      {/* ══ TABLE ══ */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📊</span>
          <h3>No companies match your filters</h3>
          <p>Try adjusting your search or filter criteria.</p>
          <button className={styles.resetBtn} onClick={() => setFilters(DEFAULT)} style={{ marginTop: '12px' }}>Reset Filters</button>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thIdx}>#</th>
                <th className={styles.thCompany} onClick={() => toggleSort('name')}>Company {arrow('name')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('revenueRaw')}>Revenue {arrow('revenueRaw')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('patRaw')}>PAT {arrow('patRaw')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('netMargin')}>Net Margin {arrow('netMargin')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('ebitdaMargin')}>EBITDA {arrow('ebitdaMargin')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('roe')}>ROE {arrow('roe')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('debtEquity')}>D/E {arrow('debtEquity')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('revenueGrowth')}>Growth {arrow('revenueGrowth')}</th>
                <th className={styles.thRight} onClick={() => toggleSort('probeScore')}>Score {arrow('probeScore')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.cin} className={styles.row}>
                  <td className={styles.tdIdx}>{i + 1}</td>
                  <td className={styles.tdCompany}>
                    <Link href={`/company/${c.cin}`} className={styles.companyLink}>
                      <div className={styles.avatar}>
                        {c.name.split(' ').filter(w => w.length > 1 && w[0] === w[0].toUpperCase()).map(w => w[0]).join('').slice(0, 2)}
                      </div>
                      <div className={styles.companyInfo}>
                        <div className={styles.companyName}>{c.name}</div>
                        <div className={styles.companyMeta}>
                          <span className={styles.sectorBadge}>{c.sector}</span>
                          {c.compliance === 'ACTIVE compliant' && <span className={styles.complianceBadge}>✓ Active</span>}
                          {c.bureauDefaults === true && <span className={styles.defaultBadge}>⚠ Defaults</span>}
                          {c.pendingCases === true && <span className={styles.casesBadge}>⚖ Cases</span>}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className={styles.tdRight}>
                    <span className={styles.primaryVal}>{c.revenue}</span>
                    {c.latestYear && <span className={styles.subYear}>FY {c.latestYear.slice(0, 4)}</span>}
                  </td>
                  <td className={`${styles.tdRight} ${c.patRaw >= 0 ? styles.positive : styles.negative}`}>{c.pat}</td>
                  <td className={`${styles.tdRight} ${clr(c.netMargin)}`}>{fmt(c.netMargin)}</td>
                  <td className={`${styles.tdRight} ${clr(c.ebitdaMargin)}`}>{fmt(c.ebitdaMargin)}</td>
                  <td className={`${styles.tdRight} ${clr(c.roe)}`}>{fmt(c.roe)}</td>
                  <td className={`${styles.tdRight} ${clr(c.debtEquity, false)}`}>{c.debtEquity !== null ? c.debtEquity.toFixed(2) : '—'}</td>
                  <td className={`${styles.tdRight} ${clr(c.revenueGrowth)}`}>{fmt(c.revenueGrowth)}</td>
                  <td className={styles.tdRight}>
                    {c.probeScore !== null ? (
                      <div className={styles.scoreWrap}>
                        <div className={styles.scoreBar}>
                          <div className={styles.scoreFill} style={{ width: `${(c.probeScore / 10) * 100}%`, background: c.probeScore >= 7 ? 'var(--color-success)' : c.probeScore >= 4 ? 'var(--color-warning)' : 'var(--color-danger)' }} />
                        </div>
                        <span className={styles.scoreNum}>{c.probeScore.toFixed(1)}</span>
                      </div>
                    ) : <span className={styles.noData}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className={styles.footer}>
        All data sourced from MCA filings via Probe42 API · {data.filter(c => c.latestYear).length} companies with financial data
      </footer>
    </div>
  );
}
