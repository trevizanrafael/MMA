import type { ReactNode } from 'react';
import styles from './StatePanel.module.css';

interface StatePanelProps {
  kind: 'empty' | 'loading' | 'error' | 'unavailable';
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}

export function StatePanel({ kind, title, children, action }: StatePanelProps) {
  return (
    <div className={`${styles.state} ${styles[kind]}`} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'loading' && <span className={styles.bar} aria-hidden="true" />}
      <p className={styles.title}>{title}</p>
      {children && <p className={styles.text}>{children}</p>}
      {action}
    </div>
  );
}
