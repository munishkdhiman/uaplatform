'use client';

import styles from '../FinancialsTab/FinancialsTab.module.css';
import { RevenueProfitChart } from '@/components/cdp/_charts/RevenueProfitChart';
import { RatiosChart } from '@/components/cdp/_charts/RatiosChart';
import { DebtEquityChart } from '@/components/cdp/_charts/DebtEquityChart';
import { CashFlowChart } from '@/components/cdp/_charts/CashFlowChart';
import { SubSection } from '@/components/cdp/SectionBlock/SectionBlock';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import { getFilteredFinancials, hasConsolidated, type FinancialNature } from '@/lib/probeMapper';
import type { ProbeData } from '@/lib/probeTypes';
import type { UserTier } from '@/lib/auth-types';

import { OcfPatChart } from '@/components/cdp/_charts/OcfPatChart';
import { McapEbitdaCard } from '@/components/cdp/_charts/McapEbitdaCard';

// Inline RatiosTable import to avoid separate file
const RatiosTable = require('../FinancialsTab/RatiosTable').RatiosTable;

interface ChartsSectionProps {
  data: ProbeData;
  userTier: UserTier;
}

export function ChartsSection({ data, userTier }: ChartsSectionProps) {
  const financials = data.financials ?? [];
  const allYears = getFilteredFinancials(financials, 'STANDALONE');
  const canSeeFullHistory = userTier === 'premium';
  const filteredYears = canSeeFullHistory ? allYears : allYears.slice(0, 1);

  return (
    <div>
      <div className={styles.chartGrid}>
        
        {/* New EV/EBITDA Numeric Block */}
        <div style={{ gridColumn: '1 / -1', marginBottom: 'var(--space-4)' }}>
           <McapEbitdaCard data={data} />
        </div>

        <div className={styles.chartCard} style={{ gridColumn: 'span 2' }}>
          <h3 className={styles.chartTitle}>OCF vs PAT Ratio</h3>
          <div className={styles.chartArea}><OcfPatChart financials={filteredYears} /></div>
        </div>

        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Revenue & Profit Trend</h3>
          <div className={styles.chartArea}><RevenueProfitChart financials={filteredYears} /></div>
        </div>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Key Ratios</h3>
          <PremiumGate requiredTier="premium" userTier={userTier} label="Key Ratios Chart" id="gate-chart-ratios">
            <div className={styles.chartArea}><RatiosChart financials={allYears} /></div>
          </PremiumGate>
        </div>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Debt & Equity</h3>
          <div className={styles.chartArea}><DebtEquityChart financials={filteredYears} /></div>
        </div>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Cash Flow Breakdown</h3>
          <div className={styles.chartArea}><CashFlowChart financials={filteredYears} /></div>
        </div>
      </div>

      <SubSection title="Key Ratios Table">
        <PremiumGate requiredTier="premium" userTier={userTier} label="Key Ratios Table" id="gate-ratios-table">
          <div className={styles.tableScroll}>
            <RatiosTable years={filteredYears} />
          </div>
        </PremiumGate>
      </SubSection>
    </div>
  );
}
