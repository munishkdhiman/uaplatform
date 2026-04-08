import styles from './page.module.css';

const DEALS = [
  { id: 'DL24-0428', participant: 'User 14', company: 'PharmaTech Solutions', qty: 500, price: 1250, side: 'Buy', time: '2024-02-05 14:23' },
  { id: 'DL24-0427', participant: 'User 32', company: 'FinTech Dynamics', qty: 1200, price: 2150, side: 'Sell', time: '2024-02-05 13:45' },
  { id: 'DL24-0426', participant: 'User 87', company: 'CloudNet Solutions', qty: 800, price: 3200, side: 'Buy', time: '2024-02-05 12:10' },
  { id: 'DL24-0425', participant: 'User 56', company: 'GreenEnergy Innovations', qty: 350, price: 980, side: 'Buy', time: '2024-02-05 11:30' },
  { id: 'DL24-0424', participant: 'User 91', company: 'LogiChain Systems', qty: 600, price: 1650, side: 'Sell', time: '2024-02-05 10:15' },
];

export default function DealsPage() {
  return (
    <div className={styles.page}>
      <div className="page-header">
        <h1>Live Deals</h1>
        <p>Live indicative deal activity — real-time market pulse</p>
      </div>

      <div className="disclaimer-banner">
        <span>⚠️</span>
        <div>
          <strong>Disclaimer:</strong> Deal activity shown is indicative and for informational purposes only. Actual trade execution, pricing, and settlement are subject to availability, negotiation, and bilateral agreements. Not a public exchange or regulated market. Premium members gain access to full deal flow data.
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Deal ID</th>
              <th>Participant</th>
              <th>Company</th>
              <th style={{textAlign:'right'}}>Qty</th>
              <th style={{textAlign:'right'}}>Price (Indicative)</th>
              <th style={{textAlign:'center'}}>Side</th>
              <th style={{textAlign:'right'}}>Date/Time</th>
            </tr>
          </thead>
          <tbody>
            {DEALS.map((d) => (
              <tr key={d.id}>
                <td><span className="font-mono">{d.id}</span></td>
                <td>{d.participant}</td>
                <td style={{fontWeight:600}}>{d.company}</td>
                <td style={{textAlign:'right'}}>{d.qty.toLocaleString()}</td>
                <td style={{textAlign:'right', fontWeight:600}}>₹{d.price.toLocaleString()}</td>
                <td style={{textAlign:'center'}}>
                  <span className={d.side === 'Buy' ? styles.sideBuy : styles.sideSell}>{d.side}</span>
                </td>
                <td style={{textAlign:'right', color:'var(--color-text-muted)', fontSize:'0.82rem'}}>{d.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.infoBar}>
        All deal activity is indicative. Please verify with your advisor before executing any trades. Data refreshes every 5 minutes.
      </div>

      <footer className="footer-disclaimer">
        Unlisted Assets is an information and research platform only. Data powered by Probe42 · Source: MCA public filings.
      </footer>
    </div>
  );
}
