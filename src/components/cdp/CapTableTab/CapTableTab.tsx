import styles from './CapTableTab.module.css';
import { ShareholdingPieChart } from './ShareholdingPieChart';
import { ShareholdingBreakdownTable } from './ShareholdingBreakdownTable';
import { MajorShareholdersTable } from './MajorShareholdersTable';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';
import {
  mapShareholdingSummary,
  mapShareholdingBreakdown,
  mapMajorHolders,
} from '@/lib/probeMapper';

interface CapTableTabProps {
  data: ProbeData;
  userTier: UserTier;
}

export function CapTableTab({ data, userTier }: CapTableTabProps) {
  const summary = mapShareholdingSummary(data.shareholdings_summary);
  const breakdown = mapShareholdingBreakdown(data.shareholdings);
  const majorHolders = mapMajorHolders(
    data.shareholdings_more_than_five_percent,
    data.director_shareholdings
  );

  const isPromoterAlert = summary?.promoterCount === 0 || summary?.promoterCount === null;

  return (
    <div className={styles.wrapper} id="cap-table-tab">
      <PremiumGate
        requiredTier="premium"
        userTier={userTier}
        label="Cap Table & Shareholding"
        id="gate-captable"
      >
        <div className={styles.capTableContent}>

          {/* ── Unified Shareholding Summary Panel ── */}
          <div className={styles.summaryPanel}>

            {/* Left: 2×2 metric grid */}
            <div className={styles.metricsCol}>
              <p className={styles.metricsTitle}>Shareholding Summary ({summary?.year.split('-')[0] ?? 'N/A'})</p>
              <div className={styles.metricsGrid}>

                <div className={styles.metricCell}>
                  <span className={styles.metricLabel}>Total Equity Shares</span>
                  <span className={styles.metricValue}>
                    {summary?.totalEquityShares.toLocaleString('en-IN') ?? '—'}
                  </span>
                </div>

                <div className={`${styles.metricCell} ${isPromoterAlert ? styles.metricCellAlert : ''}`}>
                  <span className={styles.metricLabel}>Promoter Holders</span>
                  <span className={`${styles.metricValue} ${isPromoterAlert ? styles.metricValueAlert : ''}`}>
                    {summary?.promoterCount?.toString() ?? '0'}
                  </span>
                  {isPromoterAlert && (
                    <span className={styles.warningNote}>⚠ Low promoter holding</span>
                  )}
                </div>

                <div className={styles.metricCell}>
                  <span className={styles.metricLabel}>Total Shareholders</span>
                  <span className={styles.metricValue}>
                    {summary?.totalHolders?.toString() ?? '—'}
                  </span>
                </div>

                <div className={styles.metricCell}>
                  <span className={styles.metricLabel}>Public Holders</span>
                  <span className={styles.metricValue}>
                    {summary?.publicCount?.toString() ?? '—'}
                  </span>
                </div>

              </div>
            </div>

            {/* Right: donut chart */}
            <div className={styles.chartCol}>
              <p className={styles.chartTitle}>Shareholding Pattern</p>
              <ShareholdingPieChart summary={summary} />
            </div>

          </div>

          <MajorShareholdersTable holders={majorHolders} />
          <ShareholdingBreakdownTable rows={breakdown} />

        </div>
      </PremiumGate>
    </div>
  );
}


