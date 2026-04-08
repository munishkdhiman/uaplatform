import styles from './Badge.module.css';

type BadgeVariant = 'default' | 'success' | 'danger' | 'warning' | 'info' | 'pro' | 'muted' | 'accent';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  className?: string;
  id?: string;
}

export function Badge({ children, variant = 'default', size = 'sm', dot = false, className, id }: BadgeProps) {
  return (
    <span id={id} className={`${styles.badge} ${styles[variant]} ${styles[size]} ${className ?? ''}`}>
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}
