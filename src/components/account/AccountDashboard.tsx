'use client';
import { useState } from 'react';
import styles from './AccountDashboard.module.css';
import { ProfileTab } from './ProfileTab/ProfileTab';
import { NotificationsTab } from './NotificationsTab/NotificationsTab';
import { SecurityTab } from './SecurityTab/SecurityTab';
import type { SessionUser } from '@/lib/auth-types';

const TABS = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'security', label: 'Security & Plan', icon: '🛡️' },
];

interface AccountDashboardProps {
  user: SessionUser;
}

export function AccountDashboard({ user }: AccountDashboardProps) {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className={styles.wrapper} id="account-dashboard">
      {/* Page header */}
      <div className={styles.pageHeader}>
        <div className={styles.avatarLg}>{user.name?.[0]?.toUpperCase()}</div>
        <div>
          <h1 className={styles.pageTitle}>{user.name}</h1>
          <p className={styles.pageSubtitle}>{user.email}</p>
        </div>
        <div className={styles.headerBadge}>
          <span className={`${styles.planBadge} ${styles[user.tier]}`}>
            {user.tier === 'premium' ? '⭐ Premium' : '🆓 Free Plan'}
          </span>
        </div>
      </div>

      {/* Tab nav */}
      <div className={styles.tabs} role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`account-tab-${t.id}`}
            aria-selected={activeTab === t.id}
            className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className={styles.tabContent}>
        {activeTab === 'profile' && <ProfileTab user={user} />}
        {activeTab === 'notifications' && <NotificationsTab />}
        {activeTab === 'security' && <SecurityTab user={user} />}
      </div>
    </div>
  );
}
