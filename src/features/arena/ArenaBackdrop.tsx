import { ArenaArt } from './ArenaArt';
import styles from './Arena.module.css';

/** Uma arena só, atrás de todas as telas: trocar de tela não sai do lugar. */
export function ArenaBackdrop({ isDimmed }: { isDimmed: boolean }) {
  return (
    <div className={`${styles.backdrop} ${isDimmed ? styles.dimmed : ''}`} aria-hidden="true">
      <ArenaArt />
    </div>
  );
}
