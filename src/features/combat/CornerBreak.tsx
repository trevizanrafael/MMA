import { combatText as text } from '../../i18n/combat';
import { splitName } from '../../i18n/format';
import { formatClock } from '../../i18n/narration';
import { Button } from '../../ui/Button';
import { ManagerPortrait } from '../backyard/ManagerPortrait';
import type { PlayedFight } from './CombatScreen';
import styles from './CornerBreak.module.css';
import { adviceFor, type Snapshot } from './snapshot';

/** Um minuto no banquinho: números do round e a fala do treinador. */
export function CornerBreak({ fight, snapshot, onNext }: { fight: PlayedFight; snapshot: Snapshot; onNext: () => void }) {
  const last = snapshot.history.at(-1);
  if (!last) return null;
  const { red, blue } = last;
  const rows = [
    [text.stats.landed, `${red.landed} de ${red.thrown}`, `${blue.landed} de ${blue.thrown}`],
    [text.stats.knockdowns, red.knockdowns, blue.knockdowns],
    [text.stats.takedowns, red.takedowns, blue.takedowns],
    [text.stats.control, formatClock(Math.floor(red.control)), formatClock(Math.floor(blue.control))],
  ] as const;
  return (
    <section className={styles.corner} aria-labelledby="corner-title">
      <h2 id="corner-title">{text.cornerTitle(snapshot.round)}</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">{splitName(fight.red.name).last}</th>
            <td />
            <th scope="col">{splitName(fight.blue.name).last}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, mine, theirs]) => (
            <tr key={name}>
              <td>{mine}</td>
              <th scope="row">{name}</th>
              <td>{theirs}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.advice}>
        <ManagerPortrait className={styles.coach} />
        <p>{adviceFor(snapshot)}</p>
      </div>
      <div data-nav-main="">
        <Button variant="primary" onClick={onNext}>
          {text.nextRound(snapshot.round + 1)}
        </Button>
      </div>
    </section>
  );
}
