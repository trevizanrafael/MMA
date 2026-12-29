import type { ReactNode } from 'react';
import { t } from '../i18n/ptBR';
import { Logo } from './Logo';
import styles from './Screen.module.css';

interface ScreenProps {
  title: string;
  backHref: string;
  aside?: ReactNode;
  /** Telas de leitura têm texto mais estreito; o cabeçalho fica sempre no mesmo lugar. */
  isNarrow?: boolean;
  /** Volta para a tela anterior em vez de ir para `backHref`. */
  onBack?: (() => void) | undefined;
  children: ReactNode;
}

/** Moldura das telas internas: voltar, título e marca. */
export function Screen({ title, backHref, aside, isNarrow = false, onBack, children }: ScreenProps) {
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <a
          className={styles.back}
          href={backHref}
          onClick={(event) => {
            if (!onBack) return;
            event.preventDefault();
            onBack();
          }}
        >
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
      <main className={isNarrow ? styles.narrow : undefined}>{children}</main>
    </div>
  );
}
