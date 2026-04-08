'use client';
import { useState } from 'react';
import styles from './AIInsightsCard.module.css';
import type { UserTier } from '@/lib/auth-types';

interface AIInsightsCardProps {
  cin: string;
  companyName: string;
  userTier: UserTier;
}

interface SummaryResult {
  headline: string;
  bulls: string[];
  bears: string[];
  verdict: string;
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH';
  model: string;
}

const RISK_COLOR: Record<string, string> = {
  LOW: 'var(--color-success)',
  MEDIUM: 'var(--color-gold)',
  HIGH: 'var(--color-danger)',
};

export function AIInsightsCard({ cin, companyName, userTier }: AIInsightsCardProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [error, setError] = useState('');

  const isPremium = userTier === 'premium';

  async function fetchSummary() {
    setState('loading');
    setError('');
    try {
      const res = await fetch('/api/ai/company-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Analysis failed.'); setState('error'); return; }
      setResult(data);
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
          <span className={styles.geminiIcon}>✦</span>
          <h3 className={styles.title}>AI Analysis</h3>
          <span className={styles.premiumBadge}>Premium</span>
        </div>
        <div className={styles.locked}>
          <p className={styles.lockedText}>
            Get AI-powered bull/bear analysis, risk rating, and investment verdict powered by Gemini.
          </p>
          <button className={styles.upgradeBtn} onClick={() => alert('Upgrade to Premium for AI features!')}>
            Unlock AI Analysis ✦
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.card} id="ai-insights-card">
      <div className={styles.header}>
        <span className={styles.geminiIcon}>✦</span>
        <h3 className={styles.title}>AI Analysis</h3>
        <span className={styles.modelBadge}>Gemini</span>
      </div>

      {state === 'idle' && (
        <div className={styles.idleState}>
          <p className={styles.idleText}>
            Get an AI-powered analysis of {companyName} — bull/bear factors, risk rating, and investment verdict.
          </p>
          <button className={styles.generateBtn} onClick={fetchSummary} id="ai-summary-generate">
            ✦ Generate Analysis
          </button>
        </div>
      )}

      {state === 'loading' && (
        <div className={styles.loading}>
          <div className={styles.loadingDots}>
            <span /><span /><span />
          </div>
          <p className={styles.loadingText}>Gemini is analysing {companyName}…</p>
        </div>
      )}

      {state === 'error' && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>⚠ {error}</p>
          <button className={styles.retryBtn} onClick={fetchSummary}>Retry</button>
        </div>
      )}

      {state === 'done' && result && (
        <div className={styles.resultWrap}>
          {/* Headline */}
          <p className={styles.headline}>{result.headline}</p>

          {/* Risk badge */}
          <div className={styles.riskRow}>
            <span className={styles.riskLabel}>Risk Rating:</span>
            <span className={styles.riskBadge} style={{ color: RISK_COLOR[result.riskRating] ?? 'var(--color-gold)' }}>
              ● {result.riskRating}
            </span>
          </div>

          {/* Bull / Bear columns */}
          <div className={styles.bbGrid}>
            <div className={styles.bbCol}>
              <div className={styles.bbHeader}>
                <span className={styles.bullDot} />
                Bull Case
              </div>
              <ul className={styles.bbList}>
                {result.bulls.map((b, i) => (
                  <li key={i} className={styles.bullItem}>{b}</li>
                ))}
              </ul>
            </div>
            <div className={styles.bbCol}>
              <div className={styles.bbHeader}>
                <span className={styles.bearDot} />
                Bear Case
              </div>
              <ul className={styles.bbList}>
                {result.bears.map((b, i) => (
                  <li key={i} className={styles.bearItem}>{b}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Verdict */}
          <div className={styles.verdict}>
            <span className={styles.verdictLabel}>Verdict:</span>
            <span className={styles.verdictText}>{result.verdict}</span>
          </div>

          <div className={styles.footer}>
            <span className={styles.footerNote}>Powered by Gemini · Not investment advice</span>
            <button className={styles.refreshBtn} onClick={fetchSummary}>↻ Refresh</button>
          </div>
        </div>
      )}
    </div>
  );
}
