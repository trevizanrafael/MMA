import type { ReactNode } from 'react';
import styles from './Chip.module.css';

interface ChipProps {
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'warning';
}

export function Chip({ children, tone = 'neutral' }: ChipProps) {
  return <span className={`${styles.chip} ${styles[tone]}`}>{children}</span>;
}
