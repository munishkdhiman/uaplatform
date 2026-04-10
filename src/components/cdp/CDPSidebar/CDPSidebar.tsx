import styles from './CDPSidebar.module.css';
import type { ProbeData } from '@/lib/probeTypes';

interface CDPSidebarProps {
  data?: ProbeData;
}

export function CDPSidebar({ data }: CDPSidebarProps) {
  const ki = data?.key_indicators;
  const scores = data?.probe_financial_score?.[0];
  const ip = data?.indicative_price;
  const astro = data?.ai_astro;

  return (
    <aside className={styles.sidebar}>


      {/* ── Astro Insights Card ── */}
      <div className={`${styles.card} ${styles.astroCard}`}>
        <div className={styles.astroHeader}>
          <span className={styles.astroIcon}>🔮</span>
          <span className={styles.astroTitle}>Astro Insight</span>
          <span className={styles.funBadge}>FUN</span>
        </div>
        <p className={styles.astroText}>
          {astro ? (
            <><strong>{astro.tagline}</strong><br />{astro.insight}</>
          ) : (
            <><strong>Libra (Incorporated Oct 2011)</strong><br />
            With Saturn transiting your business sector in 2026, it is a period of strict financial reckoning. The scales of Libra demand balance—which your heavily over-leveraged balance sheet desperately needs right now. Time to tighten the belt!</>
          )}
        </p>
        <div className={styles.disclaimer}>
          Entertainment only — not financial advice.
        </div>
      </div>

      {/* ── Probe Financial Score ── */}
      <div className={styles.card}>
        <div className={styles.scoreHeader}>
          <h3 className={styles.scoreTitle}>Probe Financial Score</h3>
        </div>
        <div className={styles.scoreBars}>
          <ScoreItem label="Overall Financial" value={scores?.overall_financial_score ?? 1} />
          <ScoreItem label="Growth" value={scores?.growth_score ?? 1} />
          <ScoreItem label="Profitability" value={scores?.profitability_score ?? 1} />
          <ScoreItem label="Liquidity" value={scores?.liquidity_score ?? 1} />
          <ScoreItem label="Solvency" value={scores?.solvency_score ?? 1} />
          <ScoreItem label="Efficiency" value={scores?.efficiency_score ?? 1} />
        </div>
        {scores && scores.overall_financial_score <= 3 && (
          <p className={styles.scoreNote}>⚠ Critical financial health indicators</p>
        )}
      </div>

      {/* ── Key Indicators ── */}
      {ki && (
        <div className={`${styles.card} ${styles.indicatorsCard}`}>
          <h3 className={styles.indicatorsTitle}>Key Indicators</h3>
          <div className={styles.indicatorsList}>
            {ki.revenue && <IndicatorRow label="Revenue Band" value={ki.revenue} />}
            {ki.profit && (
              <IndicatorRow
                label="Profitability"
                value={ki.profit}
                sentiment={ki.profit.toLowerCase().includes('loss') ? 'negative' : 'positive'}
              />
            )}
            {ki.employee_count && <IndicatorRow label="Employee Count" value={ki.employee_count} />}
            <IndicatorRow
              label="Pending Cases"
              value={ki.pending_cases_filed_against_this_corporate ? 'Yes' : 'No'}
              sentiment={ki.pending_cases_filed_against_this_corporate ? 'negative' : 'positive'}
            />
            <IndicatorRow
              label="Bureau Defaults"
              value={ki.bureau_defaults ? 'Yes' : 'No'}
              sentiment={ki.bureau_defaults ? 'negative' : 'positive'}
            />
            <IndicatorRow
              label="GST Delays"
              value={ki.gst_filing_delay ? 'Yes' : 'No'}
              sentiment={ki.gst_filing_delay ? 'warning' : 'positive'}
            />
            <IndicatorRow
              label="EPF Delays"
              value={ki.epf_payment_delay ? 'Yes' : 'No'}
              sentiment={ki.epf_payment_delay ? 'warning' : 'positive'}
            />
          </div>
        </div>
      )}

    </aside>
  );
}

function ScoreItem({ label, value }: { label: string; value: number }) {
  const percentage = (value / 10) * 100;
  const colorClass = value <= 3 ? styles.poor : value <= 6 ? styles.fair : styles.good;
  return (
    <div className={styles.scoreItem}>
      <div className={styles.scoreLabel}>
        <span className={styles.scoreName}>{label}</span>
        <span className={styles.scoreValue}>{value.toFixed(1)}/10</span>
      </div>
      <div className={styles.scoreBarBg}>
        <div className={`${styles.scoreFill} ${colorClass}`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function IndicatorRow({ label, value, sentiment }: { label: string; value: string; sentiment?: 'positive' | 'negative' | 'warning' }) {
  const valueClass = sentiment
    ? `${styles.indicatorValue} ${styles[sentiment]}`
    : styles.indicatorValue;
  return (
    <div className={styles.indicatorItem}>
      <span className={styles.indicatorLabel}>{label}</span>
      <span className={valueClass}>{value}</span>
    </div>
  );
}
