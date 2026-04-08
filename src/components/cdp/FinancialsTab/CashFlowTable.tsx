import styles from './FinancialTable.module.css';
import { formatIndianNumber } from '@/lib/probeMapper';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

interface CashFlowTableProps {
  years: ProbeFinancialYear[];
}

const CF_ROWS: { label: string; key: string; bold?: boolean }[] = [
  { label: 'Operating Cash Flow', key: 'cash_flows_from_used_in_operating_activities' },
  { label: 'Investing Cash Flow', key: 'cash_flows_from_used_in_investing_activities' },
  { label: 'Financing Cash Flow', key: 'cash_flows_from_used_in_financing_activities' },
  { label: 'Net Change in Cash', key: 'incr_decr_in_cash_cash_equv', bold: true },
  { label: 'Closing Cash Balance', key: 'cash_flow_statement_at_end_of_period', bold: true },
];

export function CashFlowTable({ years }: CashFlowTableProps) {
  const allNull = years.every((y) => y.cash_flow === null);

  if (allNull) {
    return (
      <div className={styles.emptyWrapper}>
        <EmptyState
          icon="📋"
          title="Cash Flow Statement not filed"
          description="This company has not filed cash flow statements. This is common for smaller entities and non-profits."
          id="cf-empty-state"
        />
      </div>
    );
  }

  return (
    <div className={styles.tableScroll}>
      <table className={styles.table} id="cf-table">
        <thead>
          <tr>
            <th className={styles.labelCol}>Line Item</th>
            {years.map((y) => (
              <th key={y.year} className={styles.yearCol}>
                FY {new Date(y.year).getFullYear()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CF_ROWS.map((row) => (
            <tr key={row.key} className={row.bold ? styles.boldRow : ''}>
              <td className={styles.labelCell}>{row.label}</td>
              {years.map((y) => {
                const cf = y.cash_flow as Record<string, number | null> | null;
                const val = cf?.[row.key] ?? null;
                const isNeg = val !== null && val < 0;
                return (
                  <td
                    key={y.year}
                    className={`${styles.valueCell} ${isNeg ? styles.negative : val !== null && val > 0 ? styles.positive : ''}`}
                  >
                    {formatIndianNumber(val)}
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
