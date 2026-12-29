import type { ReactNode } from 'react';
import { t } from '../i18n/ptBR';
import { Chip } from './Chip';
import styles from './Button.module.css';

interface CommonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
}
type ButtonProps = CommonProps & ({ href: string } | { onClick: () => void } | { soon: true });

/** Link quando navega, botão quando age, e desabilitado com aviso quando ainda não existe. */
export function Button({ children, variant = 'secondary', ...props }: ButtonProps) {
  const className = `${styles.button} ${styles[variant]}`;
  if ('href' in props) {
    return (
      <a className={className} href={props.href}>
        {children}
      </a>
    );
  }
  if ('soon' in props) {
    return (
      <button type="button" className={`${styles.button} ${styles.soon}`} disabled>
        {children} <Chip>{t.soon}</Chip>
      </button>
    );
  }
  return (
    <button type="button" className={className} onClick={props.onClick}>
      {children}
    </button>
  );
}
