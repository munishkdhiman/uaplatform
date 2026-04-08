import styles from './AlertBanner.module.css';

type AlertVariant = 'danger' | 'warning' | 'success' | 'info';

interface AlertBannerProps {
  variant: AlertVariant;
  title: string;
  message?: string;
  id?: string;
}

const icons: Record<AlertVariant, string> = {
  danger: '⚠',
  warning: '⚡',
  success: '✓',
  info: 'ℹ',
};

export function AlertBanner({ variant, title, message, id }: AlertBannerProps) {
  return (
    <div className={`${styles.banner} ${styles[variant]}`} role="alert" id={id}>
      <span className={styles.icon}>{icons[variant]}</span>
      <div className={styles.content}>
        <p className={styles.title}>{title}</p>
        {message && <p className={styles.message}>{message}</p>}
      </div>
    </div>
  );
}
