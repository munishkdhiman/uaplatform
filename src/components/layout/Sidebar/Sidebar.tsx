import styles from './Sidebar.module.css';
import Link from 'next/link';

const navItems = [
  {
    label: 'Home',
    href: '/',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    label: 'Companies',
    href: '/companies',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <rect x="9" y="9" width="6" height="12" />
      </svg>
    ),
  },
  {
    label: 'Deals',
    href: '/deals',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    ),
  },
  {
    label: 'Portfolio',
    href: '/portfolio',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    label: 'Screener',
    href: '/screener',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
      </svg>
    ),
  },
];

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav} aria-label="Main navigation">
        <div className={styles.navSection}>
          <p className={`${styles.navLabel} section-label`}>Navigation</p>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navItem} id={`sidebar-nav-${item.label.toLowerCase()}`}>
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navText}>{item.label}</span>
            </Link>
          ))}
        </div>

        <div className={styles.navSection}>
          <p className={`${styles.navLabel} section-label`}>Account</p>
          <button className={styles.navItem} id="sidebar-upgrade">
            <span className={styles.navIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </span>
            <span className={styles.navText}>Upgrade to PRO</span>
            <span className={styles.proBadge}>PRO</span>
          </button>
        </div>
      </nav>

      <div className={styles.sidebarFooter}>
        <div className={styles.footerCard}>
          <p className={styles.footerTitle}>Phase 1 Build</p>
          <p className={styles.footerSub}>Foundation & CDP complete</p>
        </div>
      </div>
    </aside>
  );
}
