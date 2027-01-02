import type { Blow } from './impact';
import styles from './ImpactOverlay.module.css';
import type { Snapshot } from './snapshot';

/** O que o jogador sente: sangue nas bordas quando leva, clarão quando acerta em cheio e a vista fechando quando balança. */
export function ImpactOverlay({ blow, snapshot }: { blow: Blow | null; snapshot: Snapshot }) {
  const { red, finish, phase } = snapshot;
  const isOut = finish?.winner === 'blue' && /ko$/.test(finish.ending.method) && phase === 'ending';
  const hurt = phase === 'fight' ? Math.max(0, 1 - Math.min(red.head, red.body) / 45) : 0;
  return (
    <div className={styles.overlay} aria-hidden="true">
      <div className={styles.hurt} style={{ opacity: hurt * 0.55 }} />
      {((phase === 'fight' && red.isRocked) || isOut) && <div className={isOut ? styles.out : styles.rocked} />}
      {blow && <div key={blow.id} className={`${styles.blow} ${styles[blow.force]} ${blow.isTaken ? styles[blow.from] : styles.landed}`} />}
    </div>
  );
}
