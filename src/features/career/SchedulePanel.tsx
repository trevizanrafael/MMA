import { formatGameDate } from '../../domain/calendar/gameDate';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Chip';
import { Panel } from '../../ui/Panel';
import styles from './Career.module.css';
import { SCHEDULE, TODAY } from './demoData';

export function SchedulePanel({ limit = SCHEDULE.length }: { limit?: number }) {
  return (
    <Panel title={t.career.schedule} action={<Button soon>{t.career.advance}</Button>}>
      <p className={styles.today}>
        {t.career.today}: {formatGameDate(TODAY)}
      </p>
      <ol>
        {SCHEDULE.slice(0, limit).map((item) => (
          <li key={item.id} className={styles.item}>
            <time dateTime={item.date} className={styles.date}>
              {formatGameDate(item.date)}
            </time>
            <div>
              <p className={styles.itemTitle}>{item.title}</p>
              <p className={styles.soft}>{item.detail}</p>
            </div>
            {item.isFight && <Chip tone="accent">Sua luta</Chip>}
          </li>
        ))}
      </ol>
    </Panel>
  );
}
