import styles from './FinancialTable.module.css';
import { formatIndianNumber, PNL_ROWS } from '@/lib/probeMapper';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

interface PnLTableProps {
  years: ProbeFinancialYear[];
}

export function PnLTable({ years }: PnLTableProps) {
  return (
    <div className={styles.tableScroll}>
      <table className={styles.table} id="pnl-table">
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
          {PNL_ROWS.map((row) => (
            <tr key={row.key} className={row.bold ? styles.boldRow : ''}>
              <td className={styles.labelCell}>{row.label}</td>
              {years.map((y) => {
                const val = y.pnl?.lineItems?.[row.key] ?? null;
                const isNeg = val !== null && (val as number) < 0;
                const cellClass = row.isProfit
                  ? isNeg
                    ? styles.negative
                    : val !== null && val !== 0
                    ? styles.positive
                    : ''
                  : '';
                return (
                  <td key={y.year} className={`${styles.valueCell} ${cellClass}`}>
                    {formatIndianNumber(val as number | null)}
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
