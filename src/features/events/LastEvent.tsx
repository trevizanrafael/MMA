import { careerPath } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import type { Career } from '../../domain/career/career';
import { t } from '../../i18n/ptBR';
import type { Slot } from '../../services/storage/careerRepository';
import { Button } from '../../ui/Button';
import { Panel } from '../../ui/Panel';
import { BoutRow } from '../fightCard/BoutRow';
import styles from './Events.module.css';

const TOP_BOUTS = 4;

/** Mostra que o mundo anda: as principais lutas do evento mais recente, de qualquer organização. */
export function LastEvent({ career, slot }: { career: Career; slot: Slot }) {
  const event = career.events.findLast(({ isDone }) => isDone);
  if (!event) return null;
  return (
    <Panel
      title={`${t.events.last}: ${event.name}`}
      action={<Button href={careerPath(slot, 'eventos')}>{t.events.seeAll}</Button>}
    >
      <p className={styles.eventInfo}>{formatGameDate(event.date)}</p>
      <ol>
        {event.bouts.slice(0, TOP_BOUTS).map((bout) => (
          <BoutRow key={bout.redId} career={career} orgId={event.orgId} bout={bout} />
        ))}
      </ol>
    </Panel>
  );
}
