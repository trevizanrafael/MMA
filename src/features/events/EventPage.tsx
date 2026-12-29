import { formatGameDate } from '../../domain/calendar/gameDate';
import { orgNameOf, type Career } from '../../domain/career/career';
import { t } from '../../i18n/ptBR';
import { StatePanel } from '../../ui/StatePanel';
import { FightCard } from '../fightCard/FightCard';
import styles from './Events.module.css';

/** Um evento, passado ou futuro, com o card inteiro. */
export function EventPage({ career, id }: { career: Career; id: string }) {
  const event = career.events.find((item) => item.id === id);
  if (!event) return <StatePanel kind="empty" title={t.events.missing}>{t.events.missingText}</StatePanel>;
  const { name, date, orgId, tier, bouts, isDone } = event;
  return (
    <section aria-labelledby="event-name" className={styles[tier]}>
      <header className={styles.header}>
        <h2 id="event-name" className={styles.name}>
          {name}
        </h2>
        <p className={styles.info}>
          {orgNameOf(career, orgId)}, {formatGameDate(date)}. {isDone ? t.events.done : t.events.notDone}
        </p>
      </header>
      {bouts.length === 0 ? (
        <StatePanel kind="empty" title={t.events.toAnnounce}>
          {t.events.toAnnounceText}
        </StatePanel>
      ) : (
        <div className={styles.card}>
          <FightCard career={career} event={event} />
        </div>
      )}
    </section>
  );
}
