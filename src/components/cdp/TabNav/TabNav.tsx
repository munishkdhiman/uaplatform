'use client';
import { useState } from 'react';
import styles from './TabNav.module.css';

interface Tab {
  id: string;
  label: string;
  icon?: string;
}

interface TabNavProps {
  tabs: Tab[];
  children: (activeTab: string) => React.ReactNode;
}

export function TabNav({ tabs, children }: TabNavProps) {
  const [active, setActive] = useState(tabs[0]?.id ?? '');

  return (
    <div className={styles.tabContainer}>
      <div className={styles.tabStrip} role="tablist" aria-label="CDP sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
            className={`${styles.tab} ${active === tab.id ? styles.active : ''}`}
            onClick={() => setActive(tab.id)}
          >
            {tab.icon && <span className={styles.tabIcon}>{tab.icon}</span>}
            {tab.label}
            {active === tab.id && <span className={styles.activeLine} />}
          </button>
        ))}
      </div>

      <div
        className={styles.tabContent}
        id={`tabpanel-${active}`}
        role="tabpanel"
        aria-labelledby={`tab-${active}`}
      >
        {children(active)}
      </div>
    </div>
  );
}
