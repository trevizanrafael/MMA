import type { Finish } from '../../domain/combat/state';
import { combatText as text } from '../../i18n/combat';
import { splitName } from '../../i18n/format';
import { describeEnding, endingShout } from '../../i18n/narration';
import { Button } from '../../ui/Button';
import type { PlayedFight } from './CombatScreen';
import styles from './Result.module.css';

/** Fim da luta jogada. Sem nocaute nem finalização, as papeletas ficam para a cena seguinte. */
export function Result({ fight, finish, onFinish }: { fight: PlayedFight; finish: Finish; onFinish: (finish: Finish) => void }) {
  const { winner, ending } = finish;
  const told = winner && ending.method !== 'decision' && ending.method !== 'nc' ? { ...ending, method: ending.method, side: winner } : null;
  return (
    <section className={`${styles.result} ${told ? styles[told.side] : ''}`} aria-live="polite">
      <p className={styles.shout}>{told ? endingShout(told) : text.judges}</p>
      <p className={styles.how}>{told ? `${splitName(fight[told.side].name).last}. ${describeEnding(told)}` : text.judgesHint}</p>
      <div data-nav-main="">
        <Button variant="primary" onClick={() => onFinish(finish)}>
          {text.seeResult}
        </Button>
      </div>
    </section>
  );
}
