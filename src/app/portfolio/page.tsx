import styles from './page.module.css';

const PORTFOLIO_STATS = { totalValue: '₹14,52,850', gain: '+₹1,23,600', returnPct: '+9.3%', holdings: 5 };

const HOLDINGS = [
  { name: 'Tata Capital', initials: 'TC', qty: 100, avgPrice: 920, cmp: 975, investedValue: 92000, currentValue: 97500, pnl: 5500, pnlPct: 5.98 },
  { name: 'Vikram Solar', initials: 'VS', qty: 200, avgPrice: 810, cmp: 875, investedValue: 162000, currentValue: 175000, pnl: 13000, pnlPct: 8.02 },
  { name: 'NSE India', initials: 'NS', qty: 50, avgPrice: 3900, cmp: 4250, investedValue: 195000, currentValue: 212500, pnl: 17500, pnlPct: 8.97 },
  { name: 'HDB Financial', initials: 'HD', qty: 300, avgPrice: 1180, cmp: 1142, investedValue: 354000, currentValue: 342600, pnl: -11400, pnlPct: -3.22 },
  { name: 'CloudNet Solutions', initials: 'CS', qty: 200, avgPrice: 2950, cmp: 3200, investedValue: 590000, currentValue: 640000, pnl: 50000, pnlPct: 8.47 },
];

export default function PortfolioPage() {
  return (
    <div className={styles.page}>
      <div className="page-header">
        <h1>My Portfolio</h1>
        <p>Track your unlisted investments in one place</p>
      </div>

      {/* Summary */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Total Value</span>
          <span className={styles.summaryValue}>{PORTFOLIO_STATS.totalValue}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Gain / Loss</span>
          <span className={`${styles.summaryValue} ${styles.positive}`}>{PORTFOLIO_STATS.gain}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Return</span>
          <span className={`${styles.summaryValue} ${styles.positive}`}>{PORTFOLIO_STATS.returnPct}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Holdings</span>
          <span className={styles.summaryValue}>{PORTFOLIO_STATS.holdings}</span>
        </div>
      </div>

      {/* Holdings table */}
      <div className={styles.tableWrap}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Company</th>
              <th style={{textAlign:'right'}}>Qty</th>
              <th style={{textAlign:'right'}}>Avg Price</th>
              <th style={{textAlign:'right'}}>CMP</th>
              <th style={{textAlign:'right'}}>Invested</th>
              <th style={{textAlign:'right'}}>Current</th>
              <th style={{textAlign:'right'}}>P&L</th>
            </tr>
          </thead>
          <tbody>
            {HOLDINGS.map((h, i) => (
              <tr key={i}>
                <td>
                  <div className={styles.companyCell}>
                    <div className={styles.avatar}>{h.initials}</div>
                    <span className={styles.companyName}>{h.name}</span>
                  </div>
                </td>
                <td style={{textAlign:'right'}}>{h.qty}</td>
                <td style={{textAlign:'right'}}>₹{h.avgPrice.toLocaleString()}</td>
                <td style={{textAlign:'right', fontWeight:600}}>₹{h.cmp.toLocaleString()}</td>
                <td style={{textAlign:'right'}}>₹{h.investedValue.toLocaleString()}</td>
                <td style={{textAlign:'right', fontWeight:600}}>₹{h.currentValue.toLocaleString()}</td>
                <td style={{textAlign:'right', fontWeight:700, color: h.pnl >= 0 ? 'var(--color-success)' : 'var(--color-danger)'}}>
                  {h.pnl >= 0 ? '+' : ''}₹{h.pnl.toLocaleString()} ({h.pnlPct.toFixed(1)}%)
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.portfolioActions}>
        <button className={styles.actionBtn}>Add Holding</button>
        <button className={styles.actionBtnSecondary}>Export CSV</button>
      </div>

      <footer className="footer-disclaimer">
        Portfolio tracking is for personal record-keeping only. Prices are indicative. Not investment advice.
      </footer>
    </div>
  );
}
