import { formatGameDate } from '../../domain/calendar/gameDate';
import type { Career } from '../../domain/career/career';
import { isFightDay, isFightWeek } from '../../domain/career/engine';
import { t } from '../../i18n/ptBR';
import { Panel } from '../../ui/Panel';
import { FightCard } from './FightCard';

/** O evento em que o jogador vai lutar, com o card inteiro, na semana da luta. */
export function OwnEvent({ career }: { career: Career }) {
  const { nextFight, orgId } = career;
  const event = career.events.find((item) => item.orgId === orgId && item.date === nextFight?.date);
  if (!event || !isFightWeek(career)) return null;
  const when = isFightDay(career) ? t.card.fightDay : t.card.fightWeek;
  return (
    <Panel title={`${when}: ${event.name}`} action={<p>{formatGameDate(event.date)}</p>}>
      <FightCard career={career} event={event} />
    </Panel>
  );
}
