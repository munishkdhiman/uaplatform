'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { CompanyListItem } from '@/lib/probeMapper';
import styles from './CompanyDirectory.module.css';

interface Props {
  companies: CompanyListItem[];
}

const SECTOR_COLORS: Record<string, string> = {
  'Sports & Entertainment': '#f97316',
  'Not For Profit Company': '#8b5cf6',
  'Automotive Components': '#0ea5e9',
  'Private Company': '#6366f1',
  'Public Company': '#22c55e',
};

function getSectorColor(classification: string | null): string {
  if (!classification) return '#6b7280';
  for (const [key, val] of Object.entries(SECTOR_COLORS)) {
    if (classification.toLowerCase().includes(key.toLowerCase())) return val;
  }
  return '#6366f1';
}

function getSectorLabel(classification: string | null, cin: string): string {
  if (!classification) return 'Private';
  // Map CINs to friendly sector labels
  if (cin === 'U92412MH2008PTC179508') return 'Sports & Entertainment';
  if (cin === 'U93030MH2011PTC222709') return 'Automotive';
  if (cin === 'U93000HR2012NPL046012') return 'Welfare Trust';
  if (classification.includes('Not For Profit')) return 'Non-Profit';
  if (classification.includes('Public')) return 'Listed';
  return 'Private';
}

function getStatusColor(status: string | null): string {
  if (!status) return 'var(--color-text-muted)';
  if (status.toLowerCase() === 'active' || status.toLowerCase() === 'unlisted') return 'var(--color-success)';
  if (status.toLowerCase().includes('struck')) return 'var(--color-danger)';
  return 'var(--color-text-muted)';
}

export function CompanyDirectory({ companies }: Props) {
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');

  const sectors = ['All', 'Sports & Entertainment', 'Automotive', 'Non-Profit', 'Private'];

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return companies.filter((c) => {
      const matchesQuery =
        !q ||
        c.legalName.toLowerCase().includes(q) ||
        c.cin.toLowerCase().includes(q) ||
        c.city?.toLowerCase().includes(q) ||
        c.state?.toLowerCase().includes(q);

      const sector = getSectorLabel(c.classification, c.cin);
      const matchesSector = sectorFilter === 'All' || sector === sectorFilter;

      return matchesQuery && matchesSector;
    });
  }, [companies, query, sectorFilter]);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Company Directory</h1>
          <p className={styles.subtitle}>
            {companies.length} unlisted companies · Deep-dive financials, director networks, and cap tables
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="none">
              <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              id="company-search"
              type="text"
              className={styles.search}
              placeholder="Search by name, CIN, or city…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
            {query && (
              <button className={styles.clearBtn} onClick={() => setQuery('')} aria-label="Clear search">
                ×
              </button>
            )}
          </div>

          <div className={styles.sectorFilters} role="group" aria-label="Sector filter">
            {sectors.map((s) => (
              <button
                key={s}
                className={`${styles.filterChip} ${sectorFilter === s ? styles.activeChip : ''}`}
                onClick={() => setSectorFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className={styles.resultsMeta} aria-live="polite">
        Showing <strong>{filtered.length}</strong> of {companies.length} companies
        {query && <> · matching <em>&quot;{query}&quot;</em></>}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🔍</div>
          <p>No companies match your search.</p>
          <button className={styles.resetBtn} onClick={() => { setQuery(''); setSectorFilter('All'); }}>
            Reset filters
          </button>
        </div>
      ) : (
        <div className={styles.grid} id="company-grid">
          {filtered.map((company) => (
            <CompanyCard key={company.cin} company={company} />
          ))}
        </div>
      )}
    </div>
  );
}

function CompanyCard({ company }: { company: CompanyListItem }) {
  const sector = getSectorLabel(company.classification, company.cin);
  const sectorColor = getSectorColor(company.classification);
  const statusColor = getStatusColor(company.efilingStatus);

  // Derive a short name for the avatar initials
  const initials = company.legalName
    .split(' ')
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  return (
    <Link href={`/company/${company.cin}`} className={styles.card} id={`company-card-${company.cin}`}>
      {/* Card accent top border */}
      <div className={styles.cardAccent} style={{ background: sectorColor }} />

      <div className={styles.cardHeader}>
        <div className={styles.avatar} style={{ background: `${sectorColor}22`, color: sectorColor }}>
          {initials}
        </div>
        <div className={styles.cardMeta}>
          <span className={styles.sectorChip} style={{ background: `${sectorColor}1a`, color: sectorColor }}>
            {sector}
          </span>
          <span className={styles.statusDot} style={{ color: statusColor }}>
            ● {company.efilingStatus ?? 'Unknown'}
          </span>
        </div>
      </div>

      <h2 className={styles.cardName}>{company.legalName}</h2>
      <p className={styles.cardCin}>{company.cin}</p>

      <div className={styles.cardStats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Paid-up Capital</span>
          <span className={styles.statValue}>{company.paidUpCapital}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Incorporated</span>
          <span className={styles.statValue}>{company.incorporationDate}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Location</span>
          <span className={styles.statValue}>
            {[company.city, company.state].filter(Boolean).join(', ') || '—'}
          </span>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <span className={styles.viewLink}>View Profile →</span>
        {company.activeCompliance?.toLowerCase().includes('active') && (
          <span className={styles.complianceBadge}>✓ Compliant</span>
        )}
      </div>
    </Link>
  );
}
