import type { Side } from '../../domain/fight/ending';
import { combatText as text } from '../../i18n/combat';
import { splitName } from '../../i18n/format';
import { useActionHandler } from '../../input/inputContext';
import { Button } from '../../ui/Button';
import type { PlayedFight } from './CombatScreen';
import type { EntranceCue } from './entranceScript';
import styles from './EntranceBanner.module.css';

function Walker({ fight, side }: { fight: PlayedFight; side: Side }) {
  const { name, nickname, country, ovr } = fight[side];
  const { first, last } = splitName(name);
  return (
    <div className={`${styles.walker} ${styles[side]}`}>
      <p className={styles.first}>{first}</p>
      <p className={styles.last}>{last}</p>
      <p className={styles.details}>{[nickname && `“${nickname}”`, country, `OVR ${ovr}`].filter(Boolean).join(', ')}</p>
    </div>
  );
}

/** Letreiros por cima das entradas em 3D. */
export function EntranceBanner({ fight, cue, onSkip }: { fight: PlayedFight; cue: EntranceCue | null; onSkip: () => void }) {
  useActionHandler('back', onSkip);
  return (
    <div className={styles.banner}>
      {cue?.side && <Walker key={cue.side} fight={fight} side={cue.side} />}
      {cue?.kind === 'faceOff' && (
        <div className={styles.faceOff}>
          <p className={styles.red}>{splitName(fight.red.name).last}</p>
          <p className={styles.blue}>{splitName(fight.blue.name).last}</p>
        </div>
      )}
      <div className={styles.skip} data-nav-main="">
        <Button onClick={onSkip}>{text.skip}</Button>
      </div>
    </div>
  );
}
