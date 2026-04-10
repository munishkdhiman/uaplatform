'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AdminSidebar.module.css';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: '📊', isExact: true },
  { label: 'Company Data', href: '/admin/companies', icon: '🏢' },
  { label: 'Users', href: '/admin/users', icon: '👥' },
  { label: 'Prompt Engine', href: '/admin/prompts', icon: '🤖' },
  { label: 'Pricing Plans', href: '/admin/pricing', icon: '💳' },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>⚙️</span>
        <div className={styles.brandTitle}>
          UA <span>Admin</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.isExact 
            ? pathname === item.href 
            : pathname.startsWith(item.href);

          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`\${styles.navLink} \${isActive ? styles.active : ''}`}
            >
              <span className={styles.icon}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <Link href="/" className={styles.backLink}>
          ← Back to Client App
        </Link>
      </div>
    </aside>
  );
}
