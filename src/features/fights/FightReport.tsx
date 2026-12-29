import type { CareerFighter } from '../../domain/career/career';
import type { FightStory, Side } from '../../domain/fight/story';
import { splitName } from '../../i18n/format';
import { formatClock, narrate } from '../../i18n/narration';
import { Panel } from '../../ui/Panel';
import styles from './FightReport.module.css';

/** A luta contada lance a lance, com as notas dos juízes quando ela foi até o fim. */
export function FightReport({ story, red, blue }: { story: FightStory; red: CareerFighter; blue: CareerFighter }) {
  const { rounds, ending } = story;
  const names: Record<Side, string> = { red: splitName(red.name).last, blue: splitName(blue.name).last };
  return (
    <div className={styles.report}>
      {'cards' in ending && (
        <Panel title="Notas dos juízes">
          <table className={styles.cards}>
            <thead>
              <tr>
                <td />
                <th scope="col">{names.red}</th>
                <th scope="col">{names.blue}</th>
              </tr>
            </thead>
            <tbody>
              {ending.cards.map(([redScore, blueScore], index) => (
                <tr key={index}>
                  <th scope="row">Juiz {index + 1}</th>
                  <td className={redScore > blueScore ? styles.ahead : undefined}>{redScore}</td>
                  <td className={blueScore > redScore ? styles.ahead : undefined}>{blueScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
      {rounds.map(({ number, beats, winner }) => (
        <Panel key={number} title={`Round ${number}`} action={<p className={styles[winner]}>Melhor: {names[winner]}</p>}>
          <ol>
            {beats.map((beat) => (
              <li key={beat.second} className={`${styles.beat} ${styles[beat.side]}`}>
                <span className={styles.clock}>{formatClock(beat.second)}</span>
                {narrate(beat.kind, beat.variant, ending, names[beat.side], names[beat.side === 'red' ? 'blue' : 'red'])}
              </li>
            ))}
          </ol>
        </Panel>
      ))}
    </div>
  );
}
