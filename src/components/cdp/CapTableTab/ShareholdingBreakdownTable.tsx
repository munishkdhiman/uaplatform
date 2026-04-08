import styles from './ShareholdingBreakdownTable.module.css';
import type { ShareholdingBreakdownRow } from '@/lib/probeMapper';

interface ShareholdingBreakdownTableProps {
  rows: ShareholdingBreakdownRow[];
}

export function ShareholdingBreakdownTable({ rows }: ShareholdingBreakdownTableProps) {
  if (rows.length === 0) return null;

  return (
    <div className={styles.card} id="shareholding-breakdown-table">
      <h3 className={styles.title}>Category-wise Shareholding Breakdown</h3>
      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Shareholder Type</th>
              <th>Category</th>
              <th>Indian Held (Shares)</th>
              <th>Body Corporate (Shares)</th>
              <th>Total Shares</th>
              <th>% Holding</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} id={`breakdown-row-${i}`}>
                <td className={styles.typeCell}>
                  <span className={`${styles.typeBadge} ${styles[row.shareholder]}`}>
                    {row.shareholder.toUpperCase()}
                  </span>
                </td>
                <td className={styles.catCell}>{row.category}</td>
                <td>{row.indian.toLocaleString('en-IN')}</td>
                <td>{row.bodyCorporate.toLocaleString('en-IN')}</td>
                <td className={styles.bold}>{row.total.toLocaleString('en-IN')}</td>
                <td className={styles.bold}>
                  {row.totalPct !== null ? `${row.totalPct}%` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
