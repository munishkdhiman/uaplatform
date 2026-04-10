import styles from './CapTableTab.module.css';
import { ShareholdingPieChart } from './ShareholdingPieChart';
import { ShareholdingBreakdownTable } from './ShareholdingBreakdownTable';
import { MajorShareholdersTable } from './MajorShareholdersTable';
import { ChargesSection } from './ChargesSection';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';
import {
  mapShareholdingSummary,
  mapShareholdingBreakdown,
  mapMajorHolders,
  mapCharges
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

  const charges = mapCharges(
    data.company.sum_of_charges,
    data.charge_sequence as never[],
    data.open_charges as never[]
  );

  const isPromoterAlert = summary?.promoterCount === 0 || summary?.promoterCount === null;

  // Mapped generic lists for UI
  const subsidiaries = (data as any).subsidiaries || [];
  const holdingCos = (data as any).holding_companies || [];
  const gst = (data as any).gst_registrations || [];
  const epfo = (data as any).epfo_establishments || [];

  return (
    <div className={styles.wrapper} id="cap-table-tab">
      <PremiumGate requiredTier="free" userTier={userTier} label="Cap Table & Shareholding" id="gate-captable">
        <div className={styles.capTableContent}>

          {/* ── Unified Shareholding Summary Panel ── */}
          <div className={styles.summaryPanel}>
            {/* Left: metrics */}
            <div className={styles.metricsCol}>
              <p className={styles.metricsTitle}>Shareholding Summary ({summary?.year.split('-')[0] ?? 'N/A'})</p>
              <div className={styles.metricsGrid}>
                <div className={styles.metricCell}>
                  <span className={styles.metricLabel}>Total Equity Shares</span>
                  <span className={styles.metricValue}>{summary?.totalEquityShares.toLocaleString('en-IN') ?? '—'}</span>
                </div>
                <div className={`${styles.metricCell} ${isPromoterAlert ? styles.metricCellAlert : ''}`}>
                  <span className={styles.metricLabel}>Promoter Holders</span>
                  <span className={`${styles.metricValue} ${isPromoterAlert ? styles.metricValueAlert : ''}`}>
                    {summary?.promoterCount?.toString() ?? '0'}
                  </span>
                  {isPromoterAlert && <span className={styles.warningNote}>⚠ Low promoter holding</span>}
                </div>
                {/* Breakout Preference Shares specifically */}
                <div className={styles.metricCell}>
                  <span className={styles.metricLabel}>Preference Shares</span>
                  <span className={styles.metricValue}>
                    {summary && 'totalPreferenceShares' in summary ? (summary as any).totalPreferenceShares?.toLocaleString('en-IN') : '0'}
                  </span>
                </div>
                <div className={styles.metricCell}>
                  <span className={styles.metricLabel}>Public / Other Holders</span>
                  <span className={styles.metricValue}>{summary?.publicCount?.toString() ?? '—'}</span>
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

          {/* Structural Network visual block */}
          <SubSection title="Corporate Group Structure">
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
                <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                   <h4 style={{ margin: '0 0 var(--space-4) 0', color: 'var(--color-ink)', fontSize: '0.9rem' }}>Holding Companies</h4>
                   {holdingCos.length > 0 ? (
                      <ul style={{ margin: 0, padding: '0 0 0 16px', fontSize: '0.85rem' }}>
                         {holdingCos.map((h: any, i: number) => <li key={i}>{h.name || h}</li>)}
                      </ul>
                   ) : <div style={{ fontSize: '0.85rem', color: 'var(--color-slate)' }}>No holding companies mapped.</div>}
                </div>
                <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                   <h4 style={{ margin: '0 0 var(--space-4) 0', color: 'var(--color-ink)', fontSize: '0.9rem' }}>Subsidiaries</h4>
                   {subsidiaries.length > 0 ? (
                      <ul style={{ margin: 0, padding: '0 0 0 16px', fontSize: '0.85rem' }}>
                         {subsidiaries.map((h: any, i: number) => <li key={i}>{h.name || h}</li>)}
                      </ul>
                   ) : <div style={{ fontSize: '0.85rem', color: 'var(--color-slate)' }}>No subsidiaries mapped.</div>}
                </div>
             </div>
          </SubSection>

          {/* Charges and Liens moved here from Governance */}
          <div style={{ marginTop: 'var(--space-8)' }}>
             <SubSection title="Charges & Liens Detail">
               <ChargesSection charges={charges} />
             </SubSection>
          </div>

          {/* Registrations List */}
          <SubSection title="Tax & Employee Registrations">
             <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <div style={{ border: '1px solid var(--color-border)', padding: '8px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-secondary)', fontSize: '0.85rem' }}>
                   <strong>GST:</strong> {gst.length > 0 ? `${gst.length} Active Registrations` : 'Information Gated'}
                </div>
                <div style={{ border: '1px solid var(--color-border)', padding: '8px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-secondary)', fontSize: '0.85rem' }}>
                   <strong>EPFO:</strong> {epfo.length > 0 ? `${epfo.length} Branches Registered` : 'Information Gated'}
                </div>
             </div>
          </SubSection>

        </div>
      </PremiumGate>
    </div>
  );
}


