import { splitName } from '../../i18n/format';
import { describeEnding, endingShout } from '../../i18n/narration';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './Endings.module.css';
import type { Fight } from './fight';

export function FinishShout({ fight }: { fight: Fight }) {
  const { ending } = fight.story;
  if (ending.method === 'draw') return null;
  if (ending.method === 'nc') {
    return (
      <div className={styles.shout}>
        <p className={styles.word}>{endingShout(ending)}</p>
        <p className={styles.how}>{describeEnding(ending)}</p>
      </div>
    );
  }
  return (
    <div className={`${styles.shout} ${styles[ending.side]}`}>
      <FighterPhoto id={fight[ending.side].id} className={styles.finisher} mirrored={ending.side === 'blue'} />
      <p className={styles.word}>{endingShout(ending)}</p>
      <p className={styles.how}>{describeEnding(ending)}</p>
    </div>
  );
}

export function JudgeCards({ fight }: { fight: Fight }) {
  const { ending } = fight.story;
  if (ending.method !== 'draw' && ending.method !== 'decision') return null;
  return (
    <div className={styles.judges}>
      <p className={styles.judgesTitle}>{endingShout({ method: 'decision', side: 'red', type: 'unanimous', cards: [] })}</p>
      <p className={styles.names}>
        <span>{splitName(fight.red.name).last}</span>
        <span>{splitName(fight.blue.name).last}</span>
      </p>
      <ol>
        {ending.cards.map(([red, blue], index) => (
          <li key={index} style={{ animationDelay: `${500 + index * 850}ms` }}>
            <strong className={red > blue ? styles.ahead : undefined}>{red}</strong>
            <span>Juiz {index + 1}</span>
            <strong className={blue > red ? styles.ahead : undefined}>{blue}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}
