'use client';

import styles from './FinancialsTab.module.css';
import { PnLTable } from './PnLTable';
import { BalanceSheetTable } from './BalanceSheetTable';
import { CashFlowTable } from './CashFlowTable';
import { RatiosTable } from './RatiosTable';
import { AlertBanner } from '@/components/ui/AlertBanner/AlertBanner';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import { RevenueProfitChart } from '@/components/cdp/_charts/RevenueProfitChart';
import { RatiosChart } from '@/components/cdp/_charts/RatiosChart';
import { DebtEquityChart } from '@/components/cdp/_charts/DebtEquityChart';
import { CashFlowChart } from '@/components/cdp/_charts/CashFlowChart';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import {
  getFilteredFinancials,
  hasNegativeReserves,
  type FinancialNature,
} from '@/lib/probeMapper';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';

interface FinancialsTabProps {
  data: ProbeData;
  userTier: UserTier;
}

export function FinancialsTab({ data, userTier }: FinancialsTabProps) {
  const nature: FinancialNature = 'STANDALONE';
  const financials = data.financials ?? [];

  const allFilteredYears = getFilteredFinancials(financials, nature);

  const canSeeFullHistory = userTier === 'premium';
  const filteredYears = canSeeFullHistory ? allFilteredYears : allFilteredYears.slice(0, 1);
  const negReserves = hasNegativeReserves(financials, nature);

  return (
    <div className={styles.wrapper} id="financials-block">

      {negReserves && (
        <AlertBanner
          variant="danger"
          title="Negative Reserves Alert"
          message="Accumulated losses exceed paid-in capital — this company is technically insolvent."
          id="negative-reserves-alert"
        />
      )}

      {!canSeeFullHistory && allFilteredYears.length > 1 && (
        <div className={styles.limitedBanner}>
          📊 Showing <strong>1 year</strong> of data. Upgrade to Premium for full 5-year history.
        </div>
      )}

      {/* ── Financial Parameters block ── */}
      <div style={{ display: 'flex', gap: 'var(--space-4)', margin: 'var(--space-6) 0', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px', background: 'var(--color-bg-primary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-slate)', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}>Total Employees</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{data.key_indicators.employee_count ? data.key_indicators.employee_count.toLocaleString() : 'N/A'}</div>
        </div>
        <div style={{ flex: '1 1 200px', background: 'var(--color-bg-primary)', padding: 'var(--space-4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-slate)', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}>CSR Expenditure</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{(data as any).csr_expenditure ? `₹${(data as any).csr_expenditure}` : 'Not Specified'}</div>
        </div>
      </div>

      {filteredYears.length === 0 ? (
        <div className={styles.empty}>No financial data available for {nature.toLowerCase()} statements.</div>
      ) : (
        <div className={styles.tableStack}>
          
          {/* OCF/PAT Quality Signal */}
          {(() => {
            const latest = filteredYears[0];
            const ocf = latest?.cash_flow?.cash_flows_from_used_in_operating_activities;
            const pat = latest?.pnl?.lineItems?.profit_after_tax;
            
            if (ocf === undefined || ocf === null) {
               return (
                  <div className={styles.empty} style={{ margin: 'var(--space-4) 0', background: 'var(--color-slate-dim)' }}>
                     ℹ Cash Flow Statement not filed for latest year.
                  </div>
               )
            }
            if (ocf > 0 && typeof pat === 'number' && pat < 0) {
               return (
                  <div style={{ padding: 'var(--space-4)', background: 'var(--color-success-dim)', color: 'var(--color-success-dark)', borderLeft: '4px solid var(--color-success)', margin: 'var(--space-4) 0', borderRadius: 'var(--radius-sm)' }}>
                     <strong>Positive Signal:</strong> Strong Operating Cash Flow (₹{ocf.toLocaleString('en-IN')}) despite reporting net losses. Core operations are generating cash.
                  </div>
               )
            }
            return null;
          })()}

          <SubSection title="Profit & Loss Statement">
            <div className={styles.tableScroll}>
              <PnLTable years={filteredYears} />
            </div>
          </SubSection>

          <SubSection title="Balance Sheet">
            <div className={styles.tableScroll}>
              <BalanceSheetTable years={filteredYears} />
            </div>
          </SubSection>

          <SubSection title="Cash Flow Statement">
            <div className={styles.tableScroll}>
              <CashFlowTable years={filteredYears} />
            </div>
          </SubSection>

          {!canSeeFullHistory && allFilteredYears.length > 1 && (
            <PremiumGate requiredTier="premium" userTier={userTier} label="5-Year Financial History" id="gate-five-year">
              <div className={styles.tableScroll}><PnLTable years={allFilteredYears.slice(1)} /></div>
            </PremiumGate>
          )}

        </div>
      )}
    </div>
  );
}
