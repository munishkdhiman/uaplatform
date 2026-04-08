'use client';
import { useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import { useWatchlist } from '@/hooks/useWatchlist';
import type { WatchlistItem } from '@/hooks/useWatchlist';

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export default function WatchlistPage() {
  const { items, removeFromWatchlist } = useWatchlist();
  const [view, setView] = useState<'card' | 'table'>('card');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>
            ☆ My watchlist{' '}
            <span className={styles.count}>
              {items.length} {items.length === 1 ? 'company' : 'companies'}
            </span>
          </h1>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${view === 'card' ? styles.viewActive : ''}`}
              onClick={() => setView('card')}
            >
              Card
            </button>
            <button
              className={`${styles.viewBtn} ${view === 'table' ? styles.viewActive : ''}`}
              onClick={() => setView('table')}
            >
              Table
            </button>
          </div>
          <Link href="/companies" className={styles.addBtn}>
            + Add Company
          </Link>
        </div>
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>☆</div>
          <h2 className={styles.emptyTitle}>Your watchlist is empty</h2>
          <p className={styles.emptyDesc}>
            Browse companies and click the <strong>☆ Watchlist</strong> button on any company detail page to start tracking.
          </p>
          <Link href="/companies" className={styles.emptyBtn}>
            Explore Companies →
          </Link>
        </div>
      )}

      {/* Watchlist Cards */}
      {items.length > 0 && view === 'card' && (
        <div className={styles.cardGrid}>
          {items.map((c) => (
            <WatchlistCard key={c.cin} item={c} onRemove={removeFromWatchlist} />
          ))}
          <Link href="/companies" className={styles.addCard}>
            <span>+</span>
            <span>Add company</span>
          </Link>
        </div>
      )}

      {/* Watchlist Table */}
      {items.length > 0 && view === 'table' && (
        <div className={styles.tableWrap}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Sector</th>
                <th>Paid-up Capital</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Added</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.cin}>
                  <td>
                    <Link href={`/company/${c.cin}`} className={styles.companyCell}>
                      <div className={styles.wAvatar}>{getInitials(c.name)}</div>
                      <div>
                        <div className={styles.wName}>{c.name}</div>
                        <div className={styles.wSector} style={{ fontSize: '0.7rem' }}>{c.cin}</div>
                      </div>
                    </Link>
                  </td>
                  <td>{c.classification ?? '—'}</td>
                  <td style={{ fontWeight: 600 }}>{c.paidUpCapital}</td>
                  <td>
                    <span
                      style={{
                        color: c.activeCompliance?.toLowerCase().includes('active')
                          ? 'var(--color-success)'
                          : 'var(--color-text-muted)',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                      }}
                    >
                      {c.activeCompliance ?? '—'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                    {new Date(c.addedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td>
                    <button
                      className={styles.removeBtn}
                      onClick={() => removeFromWatchlist(c.cin)}
                      title="Remove from watchlist"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className="footer-disclaimer">
        Unlisted Assets is an information and research platform only. Data powered by Probe42 · Source: MCA public filings.
      </footer>
    </div>
  );
}

/* --- Individual watchlist card --- */
function WatchlistCard({ item, onRemove }: { item: WatchlistItem; onRemove: (cin: string) => void }) {
  const initials = getInitials(item.name);
  const isActive = item.activeCompliance?.toLowerCase().includes('active') ?? false;

  return (
    <div className={styles.wCard}>
      <button
        className={styles.removeBtn}
        onClick={() => onRemove(item.cin)}
        title="Remove from watchlist"
      >
        ×
      </button>

      <Link href={`/company/${item.cin}`} className={styles.wCardLink}>
        <div className={styles.wCardTop}>
          <div className={styles.wAvatar}>{initials}</div>
          <div>
            <div className={styles.wName}>{item.name}</div>
            <div className={styles.wSector}>{item.classification ?? 'Unlisted Company'}</div>
          </div>
        </div>

        <div className={styles.wPriceRow}>
          <span className={styles.wPrice}>{item.paidUpCapital}</span>
          <span className={isActive ? styles.changeUp : styles.changeDown}>
            {isActive ? '● Active' : '● Inactive'}
          </span>
        </div>

        <div className={styles.wCardMeta}>
          <span className={styles.wMetaLabel}>CIN</span>
          <span className={styles.wMetaValue}>{item.cin}</span>
        </div>

        <div className={styles.wCardMeta}>
          <span className={styles.wMetaLabel}>Added</span>
          <span className={styles.wMetaValue}>
            {new Date(item.addedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
      </Link>

      <div className={styles.wActions}>
        <Link href={`/company/${item.cin}`} className={styles.wActionBtn} title="View Details">
          📊 View
        </Link>
      </div>
    </div>
  );
}
