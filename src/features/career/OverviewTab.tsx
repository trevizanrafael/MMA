import { t } from '../../i18n/ptBR';
import { FightPoster } from './FightPoster';
import styles from './Career.module.css';
import { RecordPanel } from './RecordPanel';
import { SchedulePanel } from './SchedulePanel';

export function OverviewTab() {
  return (
    <div className={styles.stack}>
      <FightPoster title={t.career.nextFight} />
      <div className={styles.columns}>
        <SchedulePanel limit={3} />
        <RecordPanel />
      </div>
    </div>
  );
}
