'use client';

import { useState } from 'react';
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
  hasConsolidated,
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
  const [nature, setNature] = useState<FinancialNature>('STANDALONE');
  const financials = data.financials ?? [];

  const hasConsolidatedData = hasConsolidated(financials);
  const allFilteredYears = getFilteredFinancials(financials, nature);

  const canSeeFullHistory = userTier === 'premium';
  const filteredYears = canSeeFullHistory ? allFilteredYears : allFilteredYears.slice(0, 1);
  const negReserves = hasNegativeReserves(financials, nature);

  return (
    <div className={styles.wrapper} id="financials-block">

      {/* Standalone / Consolidated Toggle */}
      <div className={styles.toggle}>
        <button
          id="fin-toggle-standalone"
          className={`${styles.toggleBtn} ${nature === 'STANDALONE' ? styles.toggleActive : ''}`}
          onClick={() => setNature('STANDALONE')}
        >
          Standalone
        </button>
        <button
          id="fin-toggle-consolidated"
          className={`${styles.toggleBtn} ${nature === 'CONSOLIDATED' ? styles.toggleActive : ''}`}
          onClick={() => setNature('CONSOLIDATED')}
          disabled={!hasConsolidatedData}
          title={hasConsolidatedData ? '' : 'Consolidated data not available'}
        >
          Consolidated
          {!hasConsolidatedData && <span className={styles.naTag}>N/A</span>}
        </button>
      </div>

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

      {filteredYears.length === 0 ? (
        <div className={styles.empty}>No financial data available for {nature.toLowerCase()} statements.</div>
      ) : (
        <div className={styles.tableStack}>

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
