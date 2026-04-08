'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { ScreenerRow } from '@/lib/companyDataLoader';
import styles from './ScreenerContent.module.css';

type SortField =
  | 'name'
  | 'revenueRaw'
  | 'patRaw'
  | 'netMargin'
  | 'ebitdaMargin'
  | 'roe'
  | 'roce'
  | 'debtEquity'
  | 'currentRatio'
  | 'revenueGrowth'
  | 'probeScore'
  | 'paidUpCapitalRaw';

type SortDir = 'asc' | 'desc';

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'probeScore', label: 'Probe Score' },
  { value: 'revenueRaw', label: 'Revenue' },
  { value: 'patRaw', label: 'Net Profit' },
  { value: 'netMargin', label: 'Net Margin' },
  { value: 'ebitdaMargin', label: 'EBITDA Margin' },
  { value: 'roe', label: 'ROE' },
  { value: 'roce', label: 'ROCE' },
  { value: 'debtEquity', label: 'Debt / Equity' },
  { value: 'currentRatio', label: 'Current Ratio' },
  { value: 'revenueGrowth', label: 'Revenue Growth' },
  { value: 'paidUpCapitalRaw', label: 'Paid-up Capital' },
  { value: 'name', label: 'Company Name' },
];

interface Props {
  data: ScreenerRow[];
}

export function ScreenerContent({ data }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [complianceFilter, setComplianceFilter] = useState('All');
  const [sortField, setSortField] = useState<SortField>('revenueRaw');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // Extract unique sectors
  const sectors = useMemo(() => {
    const s = new Set(data.map((c) => c.sector));
    return ['All', ...Array.from(s).sort()];
  }, [data]);

  // Extract unique compliance statuses
  const complianceStatuses = useMemo(() => {
    const s = new Set(data.map((c) => c.compliance));
    return ['All', ...Array.from(s).sort()];
  }, [data]);

  // Filter & sort
  const filtered = useMemo(() => {
    let result = [...data];

    // Search
    if (searchQuery.trim().length >= 2) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.cin.toLowerCase().includes(q) ||
          c.sector.toLowerCase().includes(q)
      );
    }

    // Sector filter
    if (sectorFilter !== 'All') {
      result = result.filter((c) => c.sector === sectorFilter);
    }

    // Compliance filter
    if (complianceFilter !== 'All') {
      result = result.filter((c) => c.compliance === complianceFilter);
    }

    // Sort
    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      const diff = (aVal as number) - (bVal as number);
      return sortDir === 'asc' ? diff : -diff;
    });

    return result;
  }, [data, searchQuery, sectorFilter, complianceFilter, sortField, sortDir]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  }

  function fmtRatio(val: number | null, suffix = '%'): string {
    if (val === null || val === undefined) return '—';
    return `${val.toFixed(1)}${suffix}`;
  }

  function colorForRatio(val: number | null, higher = true): string {
    if (val === null) return '';
    if (higher) return val > 0 ? styles.positive : val < 0 ? styles.negative : '';
    return val < 1 ? styles.positive : val > 2 ? styles.negative : '';
  }

  const sortArrow = (field: SortField) => {
    if (sortField !== field) return <span className={styles.sortIcon}>⇅</span>;
    return (
      <span className={`${styles.sortIcon} ${styles.sortActive}`}>
        {sortDir === 'asc' ? '▲' : '▼'}
      </span>
    );
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Screener</h1>
          <p className={styles.subtitle}>
            Filter and compare {data.length} unlisted companies by key financial metrics
          </p>
        </div>
        <div className={styles.headerStats}>
          <div className={styles.miniStat}>
            <span className={styles.miniStatVal}>{data.length}</span>
            <span className={styles.miniStatLabel}>Companies</span>
          </div>
          <div className={styles.miniStat}>
            <span className={styles.miniStatVal}>{filtered.length}</span>
            <span className={styles.miniStatLabel}>Showing</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {/* Search */}
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            id="screener-search"
            className={styles.searchInput}
            type="text"
            placeholder="Search by company name, CIN, or sector..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className={styles.searchClear} onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>

        <div className={styles.filterRow}>
          {/* Sector */}
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Sector</label>
            <select
              id="screener-sector"
              className={styles.filterSelect}
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
            >
              {sectors.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sectors' : s}
                </option>
              ))}
            </select>
          </div>

          {/* Compliance */}
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Compliance</label>
            <select
              id="screener-compliance"
              className={styles.filterSelect}
              value={complianceFilter}
              onChange={(e) => setComplianceFilter(e.target.value)}
            >
              {complianceStatuses.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Status' : s}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Sort By</label>
            <select
              id="screener-sort"
              className={styles.filterSelect}
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <button
            className={styles.sortDirBtn}
            onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
            title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
          >
            {sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📊</span>
          <h3>No companies match your filters</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thIdx}>#</th>
                <th className={styles.thCompany} onClick={() => toggleSort('name')}>
                  Company {sortArrow('name')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('revenueRaw')}>
                  Revenue {sortArrow('revenueRaw')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('patRaw')}>
                  PAT {sortArrow('patRaw')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('netMargin')}>
                  Net Margin {sortArrow('netMargin')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('roe')}>
                  ROE {sortArrow('roe')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('debtEquity')}>
                  D/E {sortArrow('debtEquity')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('revenueGrowth')}>
                  Growth {sortArrow('revenueGrowth')}
                </th>
                <th className={styles.thRight} onClick={() => toggleSort('probeScore')}>
                  Score {sortArrow('probeScore')}
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.cin} className={styles.row}>
                  <td className={styles.tdIdx}>{i + 1}</td>
                  <td className={styles.tdCompany}>
                    <Link href={`/company/${c.cin}`} className={styles.companyLink}>
                      <div className={styles.avatar}>
                        {c.name
                          .split(' ')
                          .filter((w) => w.length > 1 && w[0] === w[0].toUpperCase())
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div className={styles.companyInfo}>
                        <div className={styles.companyName}>{c.name}</div>
                        <div className={styles.companyMeta}>
                          <span className={styles.sectorBadge}>{c.sector}</span>
                          {c.compliance === 'ACTIVE compliant' && (
                            <span className={styles.complianceBadge}>✓ Active</span>
                          )}
                          {c.bureauDefaults === true && (
                            <span className={styles.defaultBadge}>⚠ Defaults</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className={styles.tdRight}>
                    <span className={styles.primaryVal}>{c.revenue}</span>
                    {c.latestYear && (
                      <span className={styles.subYear}>FY {c.latestYear.slice(0, 4)}</span>
                    )}
                  </td>
                  <td className={`${styles.tdRight} ${c.patRaw >= 0 ? styles.positive : styles.negative}`}>
                    {c.pat}
                  </td>
                  <td className={`${styles.tdRight} ${colorForRatio(c.netMargin)}`}>
                    {fmtRatio(c.netMargin)}
                  </td>
                  <td className={`${styles.tdRight} ${colorForRatio(c.roe)}`}>
                    {fmtRatio(c.roe)}
                  </td>
                  <td className={`${styles.tdRight} ${colorForRatio(c.debtEquity, false)}`}>
                    {c.debtEquity !== null ? c.debtEquity.toFixed(2) : '—'}
                  </td>
                  <td className={`${styles.tdRight} ${colorForRatio(c.revenueGrowth)}`}>
                    {fmtRatio(c.revenueGrowth)}
                  </td>
                  <td className={styles.tdRight}>
                    {c.probeScore !== null ? (
                      <div className={styles.scoreWrap}>
                        <div className={styles.scoreBar}>
                          <div
                            className={styles.scoreFill}
                            style={{
                              width: `${(c.probeScore / 10) * 100}%`,
                              background:
                                c.probeScore >= 7
                                  ? 'var(--color-success)'
                                  : c.probeScore >= 4
                                    ? 'var(--color-warning)'
                                    : 'var(--color-danger)',
                            }}
                          />
                        </div>
                        <span className={styles.scoreNum}>{c.probeScore.toFixed(1)}</span>
                      </div>
                    ) : (
                      <span className={styles.noData}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className={styles.footer}>
        All data sourced from MCA filings via Probe42 API. Financial metrics from latest standalone financials.
        {data.length > 0 && <span> · {data.filter((c) => c.latestYear).length} companies with financial data</span>}
      </footer>
    </div>
  );
}
