import type { ReactNode } from 'react';
import { fighterPath } from '../../app/routes';
import { useSlot } from '../career/slotContext';
import styles from './FighterLink.module.css';

interface FighterLinkProps {
  id: string;
  className?: string | undefined;
  children: ReactNode;
}

/** Todo lutador que aparece na carreira leva ao perfil dele. */
export function FighterLink({ id, className = '', children }: FighterLinkProps) {
  return (
    <a href={fighterPath(useSlot(), id)} className={`${styles.link} ${className}`}>
      {children}
    </a>
  );
}
