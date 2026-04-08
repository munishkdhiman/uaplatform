import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success';
  id?: string;
}

export function EmptyState({ icon = '—', title, description, variant = 'default', id }: EmptyStateProps) {
  return (
    <div className={`${styles.empty} ${styles[variant]}`} id={id}>
      <span className={styles.icon}>{icon}</span>
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
    </div>
  );
}
