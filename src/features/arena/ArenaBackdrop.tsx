import { ArenaArt } from './ArenaArt';
import { useOrgInView } from '../orgs/orgTheme';
import styles from './Arena.module.css';

/** Uma arena só, atrás de todas as telas: trocar de tela não sai do lugar. */
export function ArenaBackdrop({ isDimmed }: { isDimmed: boolean }) {
  const orgId = useOrgInView();
  return (
    <div className={`${styles.backdrop} ${isDimmed ? styles.dimmed : ''} ${orgId ? styles.dressed : ''}`} aria-hidden="true">
      <ArenaArt orgId={orgId} />
    </div>
  );
}
