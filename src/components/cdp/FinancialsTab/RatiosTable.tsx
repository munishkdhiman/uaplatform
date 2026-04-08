import styles from './FinancialTable.module.css';
import { formatRatio } from '@/lib/probeMapper';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

interface RatiosTableProps {
  years: ProbeFinancialYear[];
}

const RATIO_ROWS = [
  { label: 'Return on Equity', key: 'return_on_equity', suffix: 'x', higherBetter: true },
  { label: 'Return on Capital Employed', key: 'return_on_capital_employed', suffix: 'x', higherBetter: true },
  { label: 'Current Ratio', key: 'current_ratio', suffix: 'x', higherBetter: true },
  { label: 'Quick Ratio', key: 'quick_ratio', suffix: 'x', higherBetter: true },
  { label: 'Debt / Equity', key: 'debt_by_equity', suffix: 'x', higherBetter: false },
  { label: 'Interest Coverage', key: 'interest_coverage_ratio', suffix: 'x', higherBetter: true },
  { label: 'Net Margin', key: 'net_margin', suffix: '%', higherBetter: true },
  { label: 'EBITDA Margin', key: 'ebitda_margin', suffix: '%', higherBetter: true },
  { label: 'Revenue Growth', key: 'revenue_growth', suffix: '%', higherBetter: true },
] as const;

export function RatiosTable({ years }: RatiosTableProps) {
  return (
    <div className={styles.tableScroll}>
      <table className={styles.table} id="ratios-table">
        <thead>
          <tr>
            <th className={styles.labelCol}>Ratio</th>
            {years.map((y) => (
              <th key={y.year} className={styles.yearCol}>
                FY {new Date(y.year).getFullYear()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RATIO_ROWS.map((row) => (
            <tr key={row.key}>
              <td className={styles.labelCell}>{row.label}</td>
              {years.map((y) => {
                const val = y.ratios?.[row.key] ?? null;
                const isPos = val !== null && val > 0;
                const cellClass = isPos
                  ? row.higherBetter
                    ? styles.positive
                    : styles.negative
                  : val !== null && val < 0
                  ? row.higherBetter
                    ? styles.negative
                    : styles.positive
                  : '';
                return (
                  <td key={y.year} className={`${styles.valueCell} ${cellClass}`}>
                    {val !== null ? `${val.toFixed(2)}${row.suffix}` : '—'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
