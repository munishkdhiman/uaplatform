import type { Metadata } from 'next';
import '@/app/globals.css';
import styles from './auth.module.css';

export const metadata: Metadata = {
  title: { default: 'Sign In | UA Platform', template: '%s | UA Platform' },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.authShell}>
      <div className={styles.bgGlow} />
      <div className={styles.bgGlow2} />
      <div className={styles.brandBar}>
        <a href="/" className={styles.brand}>
          <span className={styles.brandIcon}>◈</span>
          <span className={styles.brandName}>UA <span className={styles.brandSub}>Platform</span></span>
        </a>
      </div>
      <main className={styles.authMain}>{children}</main>
      <footer className={styles.authFooter}>
        <p>© 2026 UA Platform · <a href="#">Privacy</a> · <a href="#">Terms</a></p>
      </footer>
    </div>
  );
}
