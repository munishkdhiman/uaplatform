'use client';
import { useState } from 'react';
import styles from './page.module.css';

const FILTERS = ['All', 'Active', 'Triggered', 'Expired'];

const PRICE_ALERTS = [
  { company: 'Tata Capital', initials: 'TC', condition: 'Drops below ₹900', distance: '7.7% away', status: 'Active', currentPrice: 975 },
  { company: 'NSE India', initials: 'NS', condition: 'Rises above ₹4,500', distance: '5.9% away', status: 'Active', currentPrice: 4250 },
  { company: 'HDB Financial', initials: 'HD', condition: 'Drops below ₹1,100', distance: '3.7% away', status: 'Active', currentPrice: 1142 },
  { company: 'Vikram Solar', initials: 'VS', condition: 'Rises above ₹850', distance: 'Triggered!', status: 'Triggered', currentPrice: 875 },
  { company: 'CloudNet Solutions', initials: 'CS', condition: 'Rises above ₹3,500', distance: '9.4% away', status: 'Expired', currentPrice: 3200 },
];

export default function AlertsPage() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = activeFilter === 'All' ? PRICE_ALERTS : PRICE_ALERTS.filter(a => a.status === activeFilter);

  return (
    <div className={styles.page}>
      <div className="page-header">
        <h1>Price Alerts</h1>
        <p>Get notified when unlisted shares hit your target prices</p>
      </div>

      {/* Usage bar */}
      <div className={styles.usageBar}>
        <div className={styles.usageInfo}>
          <span className={styles.usageLabel}>Alert usage</span>
          <span className={styles.usageCount}>2 of 20 alerts used</span>
        </div>
        <div className={styles.usageTrack}>
          <div className={styles.usageFill} style={{ width: '10%' }} />
        </div>
        <span className={styles.usageHint}>Upgrade to Pro for 20 alerts → Analyst for unlimited</span>
      </div>

      {/* Filters */}
      <div className={styles.filterRow}>
        {FILTERS.map(f => (
          <button key={f} className={`${styles.filterBtn} ${activeFilter === f ? styles.filterActive : ''}`} onClick={() => setActiveFilter(f)}>
            {f}
          </button>
        ))}
        <button className={styles.newAlertBtn}>+ New Alert</button>
      </div>

      {/* Alert cards */}
      <div className={styles.alertGrid}>
        {filtered.map((a, i) => (
          <div key={i} className={`${styles.alertCard} ${a.status === 'Triggered' ? styles.alertTriggered : ''} ${a.status === 'Expired' ? styles.alertExpired : ''}`}>
            <div className={styles.alertTop}>
              <div className={styles.alertAvatar}>{a.initials}</div>
              <div className={styles.alertInfo}>
                <div className={styles.alertCompany}>{a.company}</div>
                <div className={styles.alertCondition}>{a.condition}</div>
              </div>
            </div>
            <div className={styles.alertMeta}>
              <span className={styles.alertPrice}>Current: ₹{a.currentPrice.toLocaleString()}</span>
              <span className={`${styles.alertDistance} ${a.status === 'Triggered' ? styles.alertDistanceTriggered : ''}`}>{a.distance}</span>
            </div>
            <div className={styles.alertActions}>
              <button className={styles.alertAction}>✏️ Edit</button>
              <button className={styles.alertAction}>🔇 Mute</button>
              <button className={styles.alertAction} style={{color: 'var(--color-danger)'}}>🗑️ Delete</button>
            </div>
          </div>
        ))}
      </div>

      <footer className="footer-disclaimer">
        Alerts are based on indicative prices. Not live exchange data. Please verify independently.
      </footer>
    </div>
  );
}
