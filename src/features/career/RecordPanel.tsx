import { formatGameDate } from '../../domain/calendar/gameDate';
import { t } from '../../i18n/ptBR';
import { Panel } from '../../ui/Panel';
import styles from './Career.module.css';
import { ATHLETE, PAST_FIGHTS } from './demoData';

export function RecordPanel() {
  const { wins, losses, draws } = ATHLETE.record;
  const parts = [
    [t.career.recordParts.wins, wins],
    [t.career.recordParts.losses, losses],
    [t.career.recordParts.draws, draws],
  ] as const;
  return (
    <Panel title={t.career.record}>
      <dl className={styles.record}>
        {parts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className={styles.subheading}>{t.career.recentFights}</h3>
      <ol>
        {PAST_FIGHTS.map((fight) => (
          <li key={fight.id} className={styles.item}>
            <time dateTime={fight.date} className={styles.date}>
              {formatGameDate(fight.date)}
            </time>
            <div>
              <p className={styles.itemTitle}>
                {fight.result} contra {fight.opponent}
              </p>
              <p className={styles.soft}>{fight.method}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
