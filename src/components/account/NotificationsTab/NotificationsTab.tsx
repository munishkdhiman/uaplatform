'use client';
import { useState, useEffect } from 'react';
import styles from './NotificationsTab.module.css';

const PREFS_KEY = 'ua_notification_prefs';

const TOGGLES = [
  {
    id: 'email_filings',
    label: 'Company Filing Alerts',
    desc: 'Get notified when a company in your watchlist files an MCA document.',
    default: true,
  },
  {
    id: 'email_agm',
    label: 'AGM & Compliance Reminders',
    desc: 'Annual General Meeting dates and ROC compliance deadline alerts.',
    default: true,
  },
  {
    id: 'email_pipeline',
    label: 'Weekly Pipeline Digest',
    desc: 'A curated weekly summary of deal activity and market movements.',
    default: false,
  },
  {
    id: 'email_marketing',
    label: 'Marketing & Product Updates',
    desc: 'News about UA Platform features, promotions, and partnerships.',
    default: false,
  },
] as const;

type PrefKey = (typeof TOGGLES)[number]['id'];
type Prefs = Record<PrefKey, boolean>;

function getDefaultPrefs(): Prefs {
  return Object.fromEntries(TOGGLES.map((t) => [t.id, t.default])) as Prefs;
}

export function NotificationsTab() {
  const [prefs, setPrefs] = useState<Prefs>(getDefaultPrefs);
  const [saved, setSaved] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(PREFS_KEY);
    if (stored) {
      try { setPrefs(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  function toggle(key: PrefKey) {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  }

  function handleSave() {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className={styles.wrapper} id="notifications-tab">
      <h2 className={styles.heading}>Notification Preferences</h2>
      <p className={styles.desc}>Choose what you receive in your inbox. Preferences saved to this device.</p>

      <div className={styles.toggleList}>
        {TOGGLES.map((t) => (
          <div key={t.id} className={styles.toggleRow} id={`pref-${t.id}`}>
            <div className={styles.toggleInfo}>
              <p className={styles.toggleLabel}>{t.label}</p>
              <p className={styles.toggleDesc}>{t.desc}</p>
            </div>
            <button
              role="switch"
              aria-checked={prefs[t.id]}
              className={`${styles.toggle} ${prefs[t.id] ? styles.on : styles.off}`}
              id={`toggle-${t.id}`}
              onClick={() => toggle(t.id)}
              aria-label={`Toggle ${t.label}`}
            >
              <span className={styles.thumb} />
            </button>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button className={styles.saveBtn} id="notif-save" onClick={handleSave}>
          Save Preferences
        </button>
        {saved && <span className={styles.savedNote}>✓ Preferences saved to device</span>}
      </div>

      <div className={styles.note}>
        <p>📧 Real email delivery integrates in Phase 5. Your preferences are saved locally for now.</p>
      </div>
    </div>
  );
}
