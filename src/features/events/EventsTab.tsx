import { replaceHash } from '../../app/navigation';
import { eventsPath } from '../../app/routes';
import type { Career } from '../../domain/career/career';
import type { FightEvent } from '../../domain/events/event';
import { scheduleOf } from '../../domain/events/schedule';
import { t } from '../../i18n/ptBR';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { StatePanel } from '../../ui/StatePanel';
import { useSlot } from '../career/slotContext';
import { EventPoster } from './EventPoster';
import styles from './Events.module.css';

function rhythmOf(orgId: string): string {
  const { weekday: day, everyWeeks } = scheduleOf(orgId);
  const rhythm = everyWeeks === 1 ? 'toda semana' : `a cada ${everyWeeks} semanas`;
  return `Tem evento ${rhythm}, sempre ${day === 0 || day === 6 ? 'no' : 'na'} ${t.events.weekdays[day]}.`;
}

function Posters({ career, title, events }: { career: Career; title: string; events: readonly FightEvent[] }) {
  return (
    <ol className={styles.posters} aria-label={title}>
      {events.map((event) => (
        <li key={event.id}>
          <EventPoster career={career} event={event} />
        </li>
      ))}
    </ol>
  );
}

export function EventsTab({ career, orgId }: { career: Career; orgId: string }) {
  const slot = useSlot();
  const events = career.events.filter((event) => event.orgId === orgId);
  const upcoming = events.filter(({ isDone }) => !isDone);
  const results = events.filter(({ isDone }) => isDone).reverse();
  return (
    <>
      <ChoiceGroup
        label={t.events.organization}
        hint={rhythmOf(orgId)}
        options={career.organizations.map(({ id, name }) => ({ value: id, label: name }))}
        value={orgId}
        onChange={(next) => replaceHash(eventsPath(slot, next))}
      />
      <section aria-labelledby="upcoming-events">
        <h2 id="upcoming-events" className={styles.heading}>
          {t.events.upcoming}
        </h2>
        <Posters career={career} title={t.events.announced} events={upcoming.filter(({ bouts }) => bouts.length > 0)} />
        <h3 className={styles.subheading}>{t.events.toAnnounce}</h3>
        <Posters career={career} title={t.events.toAnnounce} events={upcoming.filter(({ bouts }) => bouts.length === 0)} />
      </section>
      <section aria-labelledby="past-events">
        <h2 id="past-events" className={styles.heading}>
          {t.events.results}
        </h2>
        {results.length === 0 ? (
          <StatePanel kind="empty" title={t.events.noResults}>
            {t.events.noResultsText}
          </StatePanel>
        ) : (
          <Posters career={career} title={t.events.results} events={results} />
        )}
      </section>
    </>
  );
}
