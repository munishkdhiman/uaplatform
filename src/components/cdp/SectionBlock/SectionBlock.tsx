import type { ReactNode } from 'react';
import styles from './SectionBlock.module.css';

interface SectionBlockProps {
  id?: string;
  eyebrow?: string;
  title: string;
  accent?: 'primary' | 'secondary' | 'tertiary' | 'success';
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Shared section wrapper that matches the Company Summary card style.
 * Provides consistent header (eyebrow label + title), accent top-border, and body padding.
 */
export function SectionBlock({
  id,
  eyebrow,
  title,
  accent = 'primary',
  headerRight,
  children,
  className,
}: SectionBlockProps) {
  return (
    <div id={id} className={`${styles.section} ${styles[accent]} ${className ?? ''}`}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <h2 className={styles.title}>{title}</h2>
        </div>
        {headerRight && <div className={styles.headerRight}>{headerRight}</div>}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}

/**
 * Sub-section divider with title line — used inside SectionBlock.body
 */
export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.subSection}>
      <h3 className={styles.subTitle}>{title}</h3>
      {children}
    </div>
  );
}
