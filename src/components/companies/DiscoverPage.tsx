'use client';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import styles from './DiscoverPage.module.css';
import type { CompanyListItem, ScreenerRow, NewsItem, IPOPipelineItem, OwnershipRow } from '@/lib/companyDataLoader';

interface Props {
  companies:   CompanyListItem[];
  screener:    ScreenerRow[];
  news:        NewsItem[];
  ipoPipeline: IPOPipelineItem[];
  ownership:   OwnershipRow[];
}

// ── helpers ──────────────────────────────────────────────────────────────────
function initials(name: string) {
  return name.split(' ').filter(w => w.length > 1).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function sentimentColor(s: string) {
  if (!s) return 'var(--color-slate)';
  const l = s.toLowerCase();
  if (l === 'positive' || l === 'bullish') return 'var(--color-success)';
  if (l === 'negative' || l === 'bearish') return 'var(--color-danger)';
  return 'var(--color-warning)';
}

function ipoStatusColor(s: string) {
  const l = s.toLowerCase();
  if (l.includes('listed')) return { fg: 'var(--color-success)', bg: 'var(--color-success-dim)' };
  if (l.includes('open') || l.includes('allot')) return { fg: 'var(--color-tertiary)', bg: 'var(--color-tertiary-dim)' };
  if (l.includes('filed') || l.includes('drhp') || l.includes('rhp') || l.includes('sebi')) return { fg: 'var(--color-primary)', bg: 'var(--color-primary-dim)' };
  return { fg: 'var(--color-warning)', bg: 'var(--color-warning-dim)' };
}

const SCREENER_PRESETS: { label: string; desc: string; icon: string; filter: Partial<Record<string, string>> }[] = [
  { label: 'Profitable Companies',      desc: 'PAT > 0',               icon: '💹', filter: { fin: 'profitable' } },
  { label: 'High Growth Companies',     desc: 'Revenue growth > 15%',  icon: '🚀', filter: { fin: 'high-growth' } },
  { label: 'Profitable & Growing',      desc: 'PAT > 0 + Growth > 10%',icon: '📈', filter: { fin: 'profitable-growth' } },
  { label: 'Revenue Leaders',           desc: 'Top 20% by revenue',    icon: '👑', filter: { fin: 'top-revenue' } },
  { label: 'Zero Debt Companies',       desc: 'D/E ratio = 0',         icon: '🛡️', filter: { fin: 'zero-debt' } },
  { label: 'Fast Growing Startups',     desc: 'Growth > 30%',          icon: '⚡', filter: { fin: 'fast-growth' } },
];

const VALUATION_PRESETS = [
  { label: 'Market-to-Book > 1×',    desc: 'Above book value',        icon: '📊', filter: { fin: 'above-book' } },
  { label: 'High ROE Companies',      desc: 'ROE > 15%',               icon: '🎯', filter: { fin: 'high-roe' } },
  { label: 'Low D/E Companies',       desc: 'D/E < 0.5×',             icon: '⚖️', filter: { fin: 'low-de' } },
  { label: 'Discounted to Allotment', desc: 'Price < allotment',       icon: '🔻', filter: { fin: 'discounted' } },
];

const REGULATORY_PRESETS = [
  { label: 'Fully Compliant',         icon: '✅', filter: { reg: 'compliant' } },
  { label: 'No Bureau Defaults',      icon: '🛡️',  filter: { reg: 'no-defaults' } },
  { label: 'With Pending Cases',      icon: '⚠️', filter: { reg: 'pending-cases' } },
  { label: 'DRHP Filed (SEBI)',       icon: '📋', filter: { ipo: 'filed' } },
  { label: 'IPO Withdrawn',          icon: '🔙', filter: { ipo: 'withdrawn' } },
];

const OWNERSHIP_PRESETS = [
  { label: 'Promoter Holding > 75%',    icon: '👥', ownerClass: 'promoter-heavy' },
  { label: 'Balanced Ownership',        icon: '⚖️', ownerClass: 'balanced' },
  { label: 'Widely Held (< 25%)',       icon: '🌐', ownerClass: 'widely-held' },
];

const TOP_SECTORS = [
  'Private Company', 'Public Company', 'Technology', 'Financial Services',
  'Healthcare', 'Consumer', 'Energy', 'Infrastructure', 'Media & Entertainment',
];

// ── Preset link builder ───────────────────────────────────────────────────────
function presetHref(filter: Record<string, string>): string {
  const params = new URLSearchParams(filter);
  return `/screener?${params.toString()}`;
}

// ── Main component ────────────────────────────────────────────────────────────
export function DiscoverPage({ companies, screener, news, ipoPipeline, ownership }: Props) {
  const [query, setQuery]     = useState('');
  const [recentlyViewed, setRecentlyViewed] = useState<{ cin: string; name: string; classification: string | null; ts: number }[]>([]);

  // Load recently viewed from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('ua_recently_viewed');
      if (raw) setRecentlyViewed(JSON.parse(raw).slice(0, 7));
    } catch { /* ignore */ }
  }, []);

  // Top by Probe score (market movers proxy)
  const topByScore = useMemo(
    () => [...screener].filter(r => r.probeScore != null).sort((a, b) => (b.probeScore ?? 0) - (a.probeScore ?? 0)).slice(0, 5),
    [screener]
  );

  // Search results
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return companies.filter(c =>
      c.legalName.toLowerCase().includes(q) ||
      c.cin.toLowerCase().includes(q) ||
      (c.city ?? '').toLowerCase().includes(q) ||
      (c.state ?? '').toLowerCase().includes(q)
    ).slice(0, 8);
  }, [companies, query]);

  // Grouped sectors for sectoral tiles
  const sectorCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of companies) {
      const s = c.classification ?? 'Other';
      map.set(s, (map.get(s) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 9);
  }, [companies]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className={styles.page}>

      {/* ══ GREETING BAR ══ */}
      <section className={styles.greetingBar}>
        <div className={styles.w}>
          <div className={styles.greetingLeft}>
            <h1 className={styles.greetingTitle}>{greeting} 👋</h1>
            <p className={styles.greetingMeta}>
              <span className={styles.greetingPill}>{companies.length} Companies</span>
              <span className={styles.greetingPill}>{ipoPipeline.length} IPO Filings</span>
              <span className={styles.greetingPill}>{news.length} Latest Updates</span>
            </p>
          </div>
          <div className={styles.greetingRight}>
            <Link href="/screener" className={styles.screenerBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              Advanced Screener
            </Link>
          </div>
        </div>
      </section>

      {/* ══ SEARCH ══ */}
      <section className={styles.searchSection}>
        <div className={styles.w}>
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="none">
              <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              id="discover-search"
              className={styles.searchInput}
              type="text"
              placeholder="Search companies by name, CIN, city…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="off"
            />
            {query && <button className={styles.searchClear} onClick={() => setQuery('')} aria-label="Clear">×</button>}
          </div>

          {searchResults.length > 0 && (
            <div className={styles.searchDropdown}>
              {searchResults.map(c => (
                <Link key={c.cin} href={`/company/${c.cin}`} className={styles.searchResult}>
                  <div className={styles.searchResultAvatar}>{initials(c.legalName)}</div>
                  <div>
                    <div className={styles.searchResultName}>{c.legalName}</div>
                    <div className={styles.searchResultMeta}>{c.cin} · {c.state ?? '—'}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══ MAIN CONTENT ══ */}
      <div className={styles.w}>

        {/* ── RECENTLY VIEWED ── */}
        {recentlyViewed.length > 0 && (
          <div className={styles.block}>
            <div className={styles.blockHeader}>
              <h2 className={styles.blockTitle}>
                <span className={styles.blockIcon}>🕐</span> Recently Viewed
              </h2>
            </div>
            <div className={styles.recentList}>
              {recentlyViewed.map((r, i) => (
                <Link key={r.cin} href={`/company/${r.cin}`} className={styles.recentRow}>
                   <span className={styles.recentRank}>{i + 1}</span>
                  <div className={styles.recentAvatar}>{initials(r.name)}</div>
                  <div className={styles.recentInfo}>
                    <div className={styles.recentName}>{r.name}</div>
                    <div className={styles.recentMeta}>{r.classification ?? 'Private Company'}</div>
                  </div>
                  <span className={styles.recentTime}>
                    {(() => {
                      const diff = Date.now() - r.ts;
                      const m = Math.floor(diff / 60000);
                      if (m < 60) return `${m}m ago`;
                      const h = Math.floor(m / 60);
                      if (h < 24) return `${h}h ago`;
                      return `${Math.floor(h / 24)}d ago`;
                    })()}
                  </span>
                  <span className={styles.recentArrow}>→</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── FEATURED SCREENERS ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>🔍</span> Featured Screeners
            </h2>
          </div>
          <div className={styles.presetGrid}>
            {SCREENER_PRESETS.map((p, i) => (
              <Link key={i} href={presetHref(p.filter as Record<string,string>)} className={styles.presetCard}>
                <span className={styles.presetIcon}>{p.icon}</span>
                <div className={styles.presetLabel}>{p.label}</div>
                <div className={styles.presetDesc}>{p.desc}</div>
                <span className={styles.presetArrow}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── VALUATION SCREENERS ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>💰</span> Valuation Screens
            </h2>
          </div>
          <div className={styles.presetGrid}>
            {VALUATION_PRESETS.map((p, i) => (
              <Link key={i} href={presetHref(p.filter as Record<string,string>)} className={styles.presetCard}>
                <span className={styles.presetIcon}>{p.icon}</span>
                <div className={styles.presetLabel}>{p.label}</div>
                <div className={styles.presetDesc}>{p.desc}</div>
                <span className={styles.presetArrow}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── REGULATORY & IPO STATUS FILTERS ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>⚖️</span> Regulatory &amp; IPO Status
            </h2>
          </div>
          <div className={styles.regulatoryGrid}>
            {REGULATORY_PRESETS.map((p, i) => (
              <Link key={i} href={presetHref(p.filter as unknown as Record<string,string>)} className={styles.regulatoryCard}>
                <span className={styles.regulatoryIcon}>{p.icon}</span>
                <span className={styles.regulatoryLabel}>{p.label}</span>
                <span className={styles.regulatoryArrow}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── OWNERSHIP FILTERS ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>👥</span> Ownership Based
            </h2>
          </div>
          <div className={styles.regulatoryGrid}>
            {OWNERSHIP_PRESETS.map((p, i) => {
              const count = ownership.filter(o => o.ownershipClass === p.ownerClass).length;
              return (
                <Link key={i} href={`/screener?ownership=${p.ownerClass}`} className={styles.regulatoryCard}>
                  <span className={styles.regulatoryIcon}>{p.icon}</span>
                  <span className={styles.regulatoryLabel}>{p.label}</span>
                  <span className={styles.regulatoryCount}>{count} co.</span>
                  <span className={styles.regulatoryArrow}>→</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ── SECTORAL ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>🏭</span> Sectoral
            </h2>
          </div>
          <div className={styles.sectorGrid}>
            {sectorCounts.map(([sector, count], i) => (
              <Link key={i} href={`/companies?sector=${encodeURIComponent(sector)}`} className={styles.sectorCard}>
                <div className={styles.sectorName}>{sector}</div>
                <div className={styles.sectorCount}>{count} companies</div>
                <span className={styles.regulatoryArrow}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── TOP BY SCORE (Market Movers analogue) ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>📊</span> Top by Financial Score
            </h2>
            <Link href="/screener" className={styles.seeAll}>See all →</Link>
          </div>

          <div className={styles.moversTable}>
             <div className={styles.moversHead}>
                <span>Company</span>
                <span>Revenue</span>
                <span>PAT</span>
                <span>D/E</span>
                <span>Score</span>
             </div>
             {topByScore.map((r, i) => (
               <Link key={r.cin} href={`/company/${r.cin}`} className={styles.moversRow}>
                 <span className={styles.moversRank}>{i + 1}</span>
                 <span className={styles.moversName}>
                   <span className={styles.moversNameText}>{r.name}</span>
                   <span className={styles.moversSector}>{r.sector}</span>
                 </span>
                 <span className={styles.moversMono}>{r.revenue}</span>
                 <span className={`${styles.moversMono} ${r.patRaw >= 0 ? styles.cg : styles.cr}`}>{r.pat}</span>
                 <span className={styles.moversMono}>{r.debtEquity != null ? `${r.debtEquity.toFixed(1)}×` : '—'}</span>
                 <span className={styles.moversScore} style={{
                   color: r.probeScore! >= 7 ? 'var(--color-success)' : r.probeScore! >= 4 ? 'var(--color-warning)' : 'var(--color-danger)'
                 }}>
                   {r.probeScore?.toFixed(1)}/10
                 </span>
               </Link>
             ))}
             {topByScore.length === 0 && (
               <div className={styles.emptyState}>No scored companies yet. Enrich companies from the admin panel.</div>
             )}
          </div>
        </div>

        {/* ── IPO PIPELINE ── */}
        {ipoPipeline.length > 0 && (
          <div className={styles.block}>
            <div className={styles.blockHeader}>
              <h2 className={styles.blockTitle}>
                <span className={styles.blockIcon}>🚀</span> IPO Pipeline
              </h2>
              <Link href="/screener?ipo=filed" className={styles.seeAll}>See all →</Link>
            </div>
            <div className={styles.ipoGrid}>
              {ipoPipeline.map(ipo => {
                const { fg, bg } = ipoStatusColor(ipo.ipoStatus);
                return (
                  <Link key={ipo.cin} href={`/company/${ipo.cin}`} className={styles.ipoCard}>
                    <div className={styles.ipoCardTop}>
                      <div className={styles.ipoAvatar}>{initials(ipo.name)}</div>
                      <span className={styles.ipoStatus} style={{ color: fg, background: bg }}>{ipo.ipoStatus}</span>
                    </div>
                    <div className={styles.ipoName}>{ipo.name}</div>
                    <div className={styles.ipoMeta}>{ipo.sector ?? 'Private Company'}</div>
                    {ipo.filingDate && (
                      <div className={styles.ipoDate}>Filed: {new Date(ipo.filingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                    )}
                    <div className={styles.ipoScore}>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '.06em' }}>Readiness</span>
                      <div className={styles.ipoScoreBar}>
                        <div className={styles.ipoScoreFill} style={{ width: `${ipo.ipoReadinessScore * 10}%`, background: fg }} />
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: fg }}>{ipo.ipoReadinessScore}/10</span>
                    </div>
                    {ipo.sebiUrl && (
                      <a href={ipo.sebiUrl} target="_blank" rel="noopener noreferrer" className={styles.ipoSebiLink} onClick={e => e.stopPropagation()}>
                        🏛️ SEBI Filing ↗
                      </a>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* ── LATEST NEWS ── */}
        {news.length > 0 && (
          <div className={styles.block}>
            <div className={styles.blockHeader}>
              <h2 className={styles.blockTitle}>
                <span className={styles.blockIcon}>📰</span> Latest Updates
              </h2>
            </div>
            <div className={styles.newsList}>
              {news.map((n, i) => (
                <a key={i} href={n.link || '#'} target="_blank" rel="noopener noreferrer" className={styles.newsRow}>
                  <span className={styles.newsSentiment} style={{ background: sentimentColor(n.sentiment) + '20', color: sentimentColor(n.sentiment) }}>
                    {n.sentiment || 'Neutral'}
                  </span>
                  <div className={styles.newsContent}>
                    <div className={styles.newsTitle}>{n.title}</div>
                    <div className={styles.newsMeta}>{n.companyName} · {new Date(n.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                  </div>
                  <span className={styles.newsArrow}>↗</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ── ALL COMPANIES ── */}
        <div className={styles.block}>
          <div className={styles.blockHeader}>
            <h2 className={styles.blockTitle}>
              <span className={styles.blockIcon}>🏢</span> All Companies
              <span className={styles.blockCount}>{companies.length}</span>
            </h2>
            <Link href="/screener" className={styles.seeAll}>Full Screener →</Link>
          </div>
          <div className={styles.allGrid}>
            {companies.slice(0, 12).map(c => (
              <Link key={c.cin} href={`/company/${c.cin}`} className={styles.allCard}>
                <div className={styles.allAvatar}>{initials(c.legalName)}</div>
                <div className={styles.allInfo}>
                  <div className={styles.allName}>{c.legalName}</div>
                  <div className={styles.allMeta}>{c.classification ?? 'Private'} · {c.state ?? '—'}</div>
                </div>
                <span className={styles.allArrow}>→</span>
              </Link>
            ))}
          </div>
          {companies.length > 12 && (
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link href="/screener" className={styles.viewAllBtn}>
                View all {companies.length} companies →
              </Link>
            </div>
          )}
        </div>

      </div>{/* end .w */}
    </div>
  );
}
