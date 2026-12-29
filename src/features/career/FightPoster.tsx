import { daysBetween, formatGameDate } from '../../domain/calendar/gameDate';
import { formatRecord } from '../../domain/fighter/record';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { ATHLETE, DIVISION, NEXT_FIGHT, OPPONENT, TODAY, type DemoFighter } from './demoData';
import { FighterBust } from './FighterBust';
import styles from './FightPoster.module.css';

const STATS: readonly [string, (fighter: DemoFighter) => string | number][] = [
  [t.career.record, (fighter) => formatRecord(fighter.record)],
  ['Ranking', (fighter) => `${fighter.ranking}º`],
  ['Idade', (fighter) => fighter.age],
  ['Altura', (fighter) => fighter.height],
  ['Envergadura', (fighter) => fighter.reach],
  ['Guarda', (fighter) => fighter.stance],
];

function Corner({ fighter, side }: { fighter: DemoFighter; side: 'red' | 'blue' }) {
  return (
    <div className={`${styles.corner} ${styles[side]}`}>
      <FighterBust className={styles.bust} mirrored={side === 'blue'} />
      <p className={styles.name}>
        <span>{fighter.firstName}</span>
        <strong>{fighter.lastName}</strong>
      </p>
    </div>
  );
}

export function FightPoster({ title }: { title: string }) {
  const days = daysBetween(TODAY, NEXT_FIGHT.date);
  return (
    <section className={styles.poster} aria-labelledby="poster-title">
      <header className={styles.header}>
        <h2 id="poster-title">
          {title}: {NEXT_FIGHT.event}
        </h2>
        <p>
          {formatGameDate(NEXT_FIGHT.date)}, em {days} dias. {NEXT_FIGHT.venue}.
        </p>
      </header>
      <Corner fighter={ATHLETE} side="red" />
      <table className={styles.tape}>
        <caption>
          {DIVISION}, {NEXT_FIGHT.rounds} rounds
        </caption>
        <thead className={styles.hidden}>
          <tr>
            <th scope="col">{ATHLETE.lastName}</th>
            <th scope="col">Medida</th>
            <th scope="col">{OPPONENT.lastName}</th>
          </tr>
        </thead>
        <tbody>
          {STATS.map(([label, read]) => (
            <tr key={label}>
              <td>{read(ATHLETE)}</td>
              <th scope="row">{label}</th>
              <td>{read(OPPONENT)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Corner fighter={OPPONENT} side="blue" />
      <footer className={styles.footer}>
        <Button soon>{t.career.simulate}</Button>
      </footer>
    </section>
  );
}
