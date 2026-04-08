'use client';
import { useEffect } from 'react';
import styles from './UpsellModal.module.css';

const FEATURES = [
  { icon: '📊', label: '5-Year Financials', desc: 'Full P&L, Balance Sheet, and Cash Flow history' },
  { icon: '📈', label: 'Key Ratios', desc: 'ROE, ROCE, Current Ratio, Debt/Equity and more' },
  { icon: '🏛️', label: 'Cap Table & Shareholding', desc: 'Full promoter/public breakdown and major holders' },
  { icon: '🕸️', label: 'Director Network', desc: 'Cross-company directorships and connection graph' },
  { icon: '🔔', label: 'Alerts & Watchlists', desc: 'Unlimited watchlists + filing alerts via email' },
  { icon: '📥', label: 'Export to Excel', desc: 'Download financials as structured spreadsheets' },
];

interface UpsellModalProps {
  featureLabel?: string;
  onClose: () => void;
}

export function UpsellModal({ featureLabel, onClose }: UpsellModalProps) {
  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div className={styles.backdrop} id="upsell-modal-backdrop" onClick={onClose}>
      <div
        className={styles.modal}
        id="upsell-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Upgrade to Premium"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.starBadge}>⭐ PREMIUM</div>
          <button className={styles.closeBtn} onClick={onClose} id="upsell-close" aria-label="Close">✕</button>
        </div>

        <div className={styles.body}>
          <h2 className={styles.title}>
            {featureLabel
              ? <>Unlock <span className={styles.accent}>{featureLabel}</span></>
              : <>Unlock Premium Access</>}
          </h2>
          <p className={styles.subtitle}>
            Get full access to every data point on every company — no limits.
          </p>

          {/* Features list */}
          <ul className={styles.featureList}>
            {FEATURES.map((f) => (
              <li key={f.label} className={styles.featureItem}>
                <span className={styles.featureIcon}>{f.icon}</span>
                <div>
                  <p className={styles.featureName}>{f.label}</p>
                  <p className={styles.featureDesc}>{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* Pricing */}
          <div className={styles.pricingCard}>
            <div className={styles.price}>
              <span className={styles.currency}>₹</span>
              <span className={styles.amount}>999</span>
              <span className={styles.period}>/month</span>
            </div>
            <p className={styles.pricingNote}>
              or <strong>₹8,999/year</strong> — save 25%
            </p>
          </div>

          {/* CTA */}
          <button
            className={styles.upgradeBtn}
            id="upsell-upgrade-btn"
            onClick={() => {
              alert('Subscription payment integration coming in Phase 6! 🚀');
              onClose();
            }}
          >
            Upgrade Now — ₹999/month
          </button>
          <p className={styles.noCommitment}>No commitment · Cancel anytime</p>
        </div>
      </div>
    </div>
  );
}
