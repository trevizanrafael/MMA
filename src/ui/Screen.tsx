import type { ReactNode } from 'react';
import { t } from '../i18n/ptBR';
import { Logo } from './Logo';
import styles from './Screen.module.css';

interface ScreenProps {
  title: string;
  backHref: string;
  aside?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}

/** Moldura das telas internas: voltar, título e marca. */
export function Screen({ title, backHref, aside, narrow = false, children }: ScreenProps) {
  return (
    <div className={`${styles.screen} ${narrow ? styles.narrow : ''}`}>
      <header className={styles.header}>
        <a className={styles.back} href={backHref}>
          <svg viewBox="0 0 12 20" aria-hidden="true">
            <path d="M10 2L3 10L10 18" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
          {t.back}
        </a>
        <h1 className={styles.title} tabIndex={-1}>
          {title}
        </h1>
        {aside}
        <Logo className={styles.logo} />
      </header>
      <main>{children}</main>
    </div>
  );
}
