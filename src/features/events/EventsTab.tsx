import { useState } from 'react';
import type { Career } from '../../domain/career/career';
import { scheduleOf } from '../../domain/events/schedule';
import { t } from '../../i18n/ptBR';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { Panel } from '../../ui/Panel';
import { StatePanel } from '../../ui/StatePanel';
import { EventItem } from './EventItem';
import styles from './Events.module.css';

const UPCOMING = 8;
const RESULTS = 12;

function rhythmOf(orgId: string): string {
  const { weekday: day, everyWeeks } = scheduleOf(orgId);
  const rhythm = everyWeeks === 1 ? 'toda semana' : `a cada ${everyWeeks} semanas`;
  return `Tem evento ${rhythm}, sempre ${day === 0 || day === 6 ? 'no' : 'na'} ${t.events.weekdays[day]}.`;
}

export function EventsTab({ career }: { career: Career }) {
  const [orgId, setOrgId] = useState(career.orgId);
  const events = career.events.filter((event) => event.orgId === orgId);
  const upcoming = events.filter(({ isDone }) => !isDone).slice(0, UPCOMING);
  const results = events
    .filter(({ isDone }) => isDone)
    .slice(-RESULTS)
    .reverse();
  return (
    <>
      <ChoiceGroup
        label={t.events.organization}
        hint={rhythmOf(orgId)}
        options={career.organizations.map(({ id, name }) => ({ value: id, label: name }))}
        value={orgId}
        onChange={setOrgId}
      />
      {/* A chave fecha os cards abertos ao trocar de organização. */}
      <div key={orgId} className={styles.columns}>
        <Panel title={t.events.upcoming}>
          <ol>
            {upcoming.map((event, index) => (
              <EventItem key={event.id} career={career} event={event} startsOpen={index === 0} />
            ))}
          </ol>
        </Panel>
        <Panel title={t.events.results}>
          {results.length === 0 ? (
            <StatePanel kind="empty" title={t.events.noResults}>
              {t.events.noResultsText}
            </StatePanel>
          ) : (
            <ol>
              {results.map((event, index) => (
                <EventItem key={event.id} career={career} event={event} startsOpen={index === 0} />
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </>
  );
}
