'use client';
import { useState } from 'react';
import styles from './WebResearchCard.module.css';
import type { UserTier } from '@/lib/auth-types';
import type { ResearchItem } from '@/app/api/ai/web-research/route';

interface WebResearchCardProps {
  cin: string;
  companyName: string;
  userTier: UserTier;
}

const CATEGORY_META: Record<string, { icon: string; color: string; label: string }> = {
  news: { icon: '📰', color: '#6366f1', label: 'News' },
  regulatory: { icon: '⚖️', color: '#f59e0b', label: 'Regulatory' },
  funding: { icon: '💰', color: '#22c55e', label: 'Funding' },
  award: { icon: '🏆', color: '#06b6d4', label: 'Award' },
  general: { icon: '📌', color: '#9ca3af', label: 'Info' },
};

export function WebResearchCard({ cin, companyName, userTier }: WebResearchCardProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const isPremium = userTier === 'premium';

  async function fetchResearch() {
    setState('loading');
    setError('');
    try {
      const res = await fetch('/api/ai/web-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin, companyName }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Research failed.'); setState('error'); return; }
      setItems(data.items ?? []);
      setLastUpdated(data.lastUpdated ? new Date(data.lastUpdated).toLocaleString('en-IN') : '');
      setState('done');
    } catch {
      setError('Network error. Please try again.');
      setState('error');
    }
  }

  if (!isPremium) {
    return (
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.icon}>🔍</span>
          <h3 className={styles.title}>Web Research</h3>
          <span className={styles.premiumBadge}>Premium</span>
        </div>
        <p className={styles.lockedText}>
          Get AI-powered live news, regulatory updates, and funding intelligence about {companyName}.
        </p>
        <button className={styles.upgradeBtn} onClick={() => alert('Upgrade to Premium for Web Research!')}>
          Unlock Web Research 🔍
        </button>
      </div>
    );
  }

  return (
    <div className={styles.card} id="web-research-card">
      <div className={styles.header}>
        <span className={styles.icon}>🔍</span>
        <h3 className={styles.title}>Web Research</h3>
        <span className={styles.modelBadge}>Grounded Search</span>
      </div>

      {state === 'idle' && (
        <div className={styles.idleState}>
          <p className={styles.idleText}>
            Fetch live news, regulatory filings, and market intelligence about {companyName}.
          </p>
          <button className={styles.fetchBtn} onClick={fetchResearch} id="web-research-fetch">
            🔍 Fetch Intelligence
          </button>
        </div>
      )}

      {state === 'loading' && (
        <div className={styles.loading}>
          <div className={styles.searchAnim}>
            <div className={styles.searchCircle} />
          </div>
          <p className={styles.loadingText}>Searching the web for {companyName}…</p>
        </div>
      )}

      {state === 'error' && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>⚠ {error}</p>
          <button className={styles.retryBtn} onClick={fetchResearch}>Retry</button>
        </div>
      )}

      {state === 'done' && (
        <div className={styles.resultWrap}>
          {items.length === 0 ? (
            <p className={styles.emptyText}>No recent news found for {companyName}.</p>
          ) : (
            <div className={styles.itemList}>
              {items.map((item, i) => {
                const meta = CATEGORY_META[item.category] ?? CATEGORY_META.general;
                return (
                  <div key={i} className={styles.item} id={`research-item-${i}`}>
                    <div className={styles.itemHeader}>
                      <span className={styles.categoryIcon}>{meta.icon}</span>
                      <span className={styles.categoryLabel} style={{ color: meta.color }}>
                        {meta.label}
                      </span>
                      {item.date && <span className={styles.itemDate}>{item.date}</span>}
                    </div>
                    <p className={styles.itemTitle}>{item.title}</p>
                    <p className={styles.itemSummary}>{item.summary}</p>
                    {item.source && (
                      <span className={styles.itemSource}>Source: {item.source}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className={styles.footer}>
            <span className={styles.footerNote}>
              {lastUpdated ? `Last fetched: ${lastUpdated}` : 'Gemini grounded search'}
            </span>
            <button className={styles.refreshBtn} onClick={fetchResearch}>↻ Refresh</button>
          </div>
        </div>
      )}
    </div>
  );
}
