'use client';
import styles from './page.module.css';

export default function SettingsPage() {

  return (
    <div className={styles.page}>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Customize your Unlisted Assets experience</p>
      </div>

      {/* Notifications */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Notifications</h2>
        <div className={styles.settingGroup}>
          <SettingToggle label="Price alert notifications" description="Get notified when your watchlisted companies hit target prices" defaultOn />
          <SettingToggle label="New research & reports" description="Receive emails when new research is published" defaultOn />
          <SettingToggle label="Deal activity alerts" description="Get notified about new buy/sell deal activity" />
          <SettingToggle label="Weekly digest" description="Receive a weekly summary of market trends and portfolio performance" defaultOn />
        </div>
      </section>

      {/* Display */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Display</h2>
        <div className={styles.settingGroup}>
          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Financial view default</span>
              <span className={styles.settingDesc}>Choose default financial statement type</span>
            </div>
            <select className={styles.settingSelect}>
              <option>Standalone</option>
              <option>Consolidated</option>
            </select>
          </div>
          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Numbers format</span>
              <span className={styles.settingDesc}>Display numbers in Indian or International format</span>
            </div>
            <select className={styles.settingSelect}>
              <option>Indian (Lakhs, Crores)</option>
              <option>International (K, M, B)</option>
            </select>
          </div>
          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <span className={styles.settingLabel}>Theme</span>
              <span className={styles.settingDesc}>Light mode is currently the default theme</span>
            </div>
            <select className={styles.settingSelect}>
              <option>Light</option>
              <option disabled>Dark (Coming soon)</option>
            </select>
          </div>
        </div>
      </section>

      {/* AI Credits */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>AI Credits</h2>
        <div className={styles.creditsCard}>
          <div className={styles.creditsInfo}>
            <span className={styles.creditsBalance}>47 credits remaining</span>
            <span className={styles.creditsDesc}>Free tier: 50 AI chat messages per session. Pro users get unlimited.</span>
          </div>
          <button className={styles.buyCreditsBtn}>Buy More Credits</button>
        </div>
      </section>

      {/* Data & Privacy */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Data & Privacy</h2>
        <div className={styles.settingGroup}>
          <SettingToggle label="Usage analytics" description="Help us improve by sharing anonymous usage data" defaultOn />
          <SettingToggle label="Search history" description="Save your recent searches for quick access" defaultOn />
        </div>
      </section>

      {/* Account Management */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Account Management</h2>
        <div className={styles.dangerZone}>
          <button className={styles.dangerBtn}>Export All Data</button>
          <button className={styles.dangerBtnRed}>Delete Account</button>
        </div>
      </section>

      <footer className="footer-disclaimer">
        Unlisted Assets is an information and research platform only. Settings are saved locally and sync on login.
      </footer>
    </div>
  );
}

function SettingToggle({ label, description, defaultOn }: { label: string; description: string; defaultOn?: boolean }) {
  return (
    <div className={styles.settingRow}>
      <div className={styles.settingInfo}>
        <span className={styles.settingLabel}>{label}</span>
        <span className={styles.settingDesc}>{description}</span>
      </div>
      <label className={styles.toggle}>
        <input type="checkbox" defaultChecked={defaultOn} />
        <span className={styles.slider} />
      </label>
    </div>
  );
}
