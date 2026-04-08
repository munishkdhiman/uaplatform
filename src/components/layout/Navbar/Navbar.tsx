'use client';
import styles from './Navbar.module.css';
import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useWatchlist } from '@/hooks/useWatchlist';

const NAV_LINKS = [
  { label: 'Discover', href: '/companies' },
  { label: 'Screener', href: '/screener' },
  { label: 'Publications', href: '/publications' },
  { label: 'Live Deals', href: '/deals' },
];

export function Navbar() {
  const { data: session, status } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{name: string; cin: string; sector: string}[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);
  const { items: watchlistItems } = useWatchlist();

  const isLoading = status === 'loading';
  const user = session?.user;

  function handleSignOut() {
    setDropdownOpen(false);
    signOut({ callbackUrl: '/login' });
  }

  // Search companies
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      setSearchOpen(false);
      return;
    }

    async function doSearch() {
      try {
        const res = await fetch(`/api/companies/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.companies || []);
          setSearchOpen(true);
        }
      } catch {
        setSearchResults([]);
      }
    }
    const t = setTimeout(doSearch, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Close search on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function navigateToCompany(cin: string) {
    setSearchOpen(false);
    setSearchQuery('');
    router.push(`/company/${cin}`);
  }

  function getInitials(name: string) {
    return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  return (
    <header className={styles.navbar} role="banner">
      {/* Brand */}
      <Link href="/" className={styles.brand} id="navbar-brand">
        <span className={styles.brandCircle}>UA</span>
        <span className={styles.brandName}>
          Unlisted <span className={styles.brandAccent}>Assets</span>
        </span>
      </Link>

      {/* Navigation links */}
      <nav className={styles.navLinks} aria-label="Main navigation">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.navLink} ${pathname === link.href ? styles.navLinkActive : ''}`}
            id={`nav-${link.label.toLowerCase().replace(' ', '-')}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Search */}
      <div className={styles.searchWrap} ref={searchRef} role="search">
        <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          id="navbar-search"
          type="search"
          className={styles.searchInput}
          placeholder="Search company, CIN, sector..."
          aria-label="Search companies"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <kbd className={styles.kbdHint}>⌘K</kbd>

        {/* Search results dropdown */}
        {searchOpen && searchResults.length > 0 && (
          <div className={styles.searchDropdown} id="search-results">
            {searchResults.map((c) => (
              <button
                key={c.cin}
                className={styles.searchResult}
                onClick={() => navigateToCompany(c.cin)}
              >
                <div className={styles.searchResultAvatar}>{getInitials(c.name)}</div>
                <div className={styles.searchResultInfo}>
                  <span className={styles.searchResultName}>{c.name}</span>
                  <span className={styles.searchResultMeta}>{c.sector} · {c.cin}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right actions */}
      <div className={styles.actions}>
        {/* Notifications */}
        {user && (
          <button className={styles.iconBtn} id="navbar-notifications" aria-label="Notifications" title="Alerts">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className={styles.notifBadge}>3</span>
          </button>
        )}

        {/* Watchlist */}
        <Link href="/watchlist" className={styles.iconBtn} id="navbar-watchlist" aria-label="Watchlist" title="My Watchlist">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          {watchlistItems.length > 0 && (
            <span className={styles.watchBadge}>{watchlistItems.length}</span>
          )}
        </Link>

        {/* Auth widget */}
        {isLoading ? (
          <div className={styles.avatarSkeleton} aria-hidden="true" />
        ) : user ? (
          <div className={styles.userMenu}>
            <button
              className={styles.avatarBtn}
              id="navbar-avatar"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              <div className={styles.avatarCircle}>{user.name?.[0]?.toUpperCase() ?? '?'}</div>
              <span className={`${styles.tierLabel} ${styles[(user.tier ?? 'free')]}`}>
                {(user.tier ?? 'free').toUpperCase()}
              </span>
              <svg className={`${styles.chevron} ${dropdownOpen ? styles.open : ''}`} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {dropdownOpen && (
              <>
                <div className={styles.dropdownBackdrop} onClick={() => setDropdownOpen(false)} />
                <div className={styles.dropdown} id="navbar-dropdown">
                  <div className={styles.dropdownHeader}>
                    <p className={styles.dropdownName}>{user.name}</p>
                    <p className={styles.dropdownEmail}>{user.email}</p>
                  </div>
                  <div className={styles.dropdownItems}>
                    <Link href="/account" className={styles.dropdownItem} id="dropdown-account" onClick={() => setDropdownOpen(false)}>
                      <span>👤</span> My Account
                    </Link>
                    <Link href="/portfolio" className={styles.dropdownItem} id="dropdown-portfolio" onClick={() => setDropdownOpen(false)}>
                      <span>📊</span> My Portfolio
                    </Link>
                    <Link href="/watchlist" className={styles.dropdownItem} id="dropdown-watchlist" onClick={() => setDropdownOpen(false)}>
                      <span>⭐</span> My Watchlist
                    </Link>
                    <Link href="/alerts" className={styles.dropdownItem} id="dropdown-alerts" onClick={() => setDropdownOpen(false)}>
                      <span>🔔</span> Price Alerts
                    </Link>
                    <Link href="/settings" className={styles.dropdownItem} id="dropdown-settings" onClick={() => setDropdownOpen(false)}>
                      <span>⚙️</span> Settings
                    </Link>
                    {(user.tier === 'free' || !user.tier) && (
                      <div className={styles.dropdownUpgrade}>
                        <Link href="/subscriptions" className={styles.upgradeLink} id="dropdown-upgrade" onClick={() => setDropdownOpen(false)}>
                          ⚡ Upgrade to PRO
                        </Link>
                      </div>
                    )}
                    <hr className={styles.dropdownDivider} />
                    <button className={styles.dropdownItem} id="dropdown-signout" onClick={handleSignOut}>
                      <span>🚪</span> Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <Link href="/login" className={styles.loginBtn} id="navbar-login">
            Login
          </Link>
        )}
      </div>
    </header>
  );
}
