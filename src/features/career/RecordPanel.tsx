import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, totalRecord, type Career } from '../../domain/career/career';
import { formatRecord } from '../../domain/fighter/record';
import { t } from '../../i18n/ptBR';
import { Panel } from '../../ui/Panel';
import styles from './Career.module.css';
import { FightHistory } from './FightHistory';

const RECENT = 3;

export function RecordPanel({ career }: { career: Career }) {
  const athlete = getFighter(career, career.athleteId);
  const { wins, losses, draws } = totalRecord(athlete);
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
      <p className={styles.soft}>
        Real até {formatGameDate(career.dataDate)}: {formatRecord(athlete.realRecord)}. No jogo:{' '}
        {formatRecord(athlete.gameRecord)}.
      </p>
      <h3 className={styles.subheading}>{t.career.history}</h3>
      <FightHistory career={career} limit={RECENT} />
    </Panel>
  );
}
