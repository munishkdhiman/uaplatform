import styles from './FinancialTable.module.css';
import { formatIndianNumber, BS_ASSET_ROWS, BS_LIABILITY_ROWS, getBSValue } from '@/lib/probeMapper';
import type { ProbeFinancialYear } from '@/lib/probeTypes';

interface BalanceSheetTableProps {
  years: ProbeFinancialYear[];
}

export function BalanceSheetTable({ years }: BalanceSheetTableProps) {
  return (
    <div className={styles.tableScroll}>
      <table className={styles.table} id="bs-table">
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
          {/* Assets Section */}
          <tr className={styles.sectionHeader}>
            <td colSpan={years.length + 1}>ASSETS</td>
          </tr>
          {BS_ASSET_ROWS.map((row) => (
            <tr key={row.key} className={row.bold ? styles.boldRow : ''}>
              <td className={styles.labelCell}>{row.label}</td>
              {years.map((y) => (
                <td key={y.year} className={styles.valueCell}>
                  {formatIndianNumber(getBSValue(y, row))}
                </td>
              ))}
            </tr>
          ))}

          {/* Liabilities Section */}
          <tr className={styles.sectionHeader}>
            <td colSpan={years.length + 1}>LIABILITIES & EQUITY</td>
          </tr>
          {BS_LIABILITY_ROWS.map((row) => {
            // Check for negative reserves on this row
            const isReservesAlert = row.isAlert;
            return (
              <tr key={row.key} className={row.bold ? styles.boldRow : ''}>
                <td className={styles.labelCell}>{row.label}</td>
                {years.map((y) => {
                  const val = getBSValue(y, row);
                  const isNeg = val !== null && val < 0;
                  const cellClass = isReservesAlert && isNeg ? styles.negative : '';
                  return (
                    <td key={y.year} className={`${styles.valueCell} ${cellClass}`}>
                      {formatIndianNumber(val)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
