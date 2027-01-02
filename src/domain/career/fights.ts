import type { GameDate } from '../calendar/gameDate.ts';
import { includesFighter, type Bout, type FightEvent } from '../events/event.ts';
import { tellFight, type FightStory } from '../fight/story.ts';
import type { FixedEnding } from '../fight/ending.ts';
import { RESULT_FOR_RED, type Outcome } from '../fighter/record.ts';
import { deriveSeed } from '../random/random.ts';
import type { Career, FightResult } from './career.ts';

/** Uma luta da carreira, marcada ou encerrada, de qualquer atleta. */
export interface CareerFight extends Bout {
  date: GameDate;
  orgId: string;
  eventName: string;
  /** null quando o evento já saiu do calendário guardado no save. */
  eventId: string | null;
  /** Preenchido nas lutas do jogador, que é sempre o canto vermelho. */
  own: FightResult | null;
  /** Final já definido; nas outras lutas, a semente decide. */
  ending: FixedEnding | null;
}

function fromEvent(career: Career, event: FightEvent, bout: Bout): CareerFight {
  const own = includesFighter(bout, career.athleteId) ? (career.history.find(({ date }) => date === event.date) ?? null) : null;
  return {
    ...bout,
    date: event.date,
    orgId: event.orgId,
    eventName: event.name,
    eventId: event.id,
    own,
    ending: own?.ending ?? null,
  };
}

const fromHistory = ({ athleteId }: Career, own: FightResult): CareerFight => ({
  divisionId: own.divisionId,
  redId: athleteId,
  blueId: own.opponentId,
  isTitleFight: own.isTitleFight,
  isBmf: own.isBmf,
  rounds: own.rounds,
  result: RESULT_FOR_RED[own.outcome],
  date: own.date,
  orgId: own.orgId,
  eventName: own.eventName,
  eventId: null,
  own,
  ending: own.ending,
});

/** Eventos antigos saem do save, mas as lutas do jogador ficam para sempre no histórico dele. */
function allFights(career: Career): CareerFight[] {
  const listed = career.events.flatMap((event) => event.bouts.map((bout) => fromEvent(career, event, bout)));
  const known = new Set(listed.flatMap(({ own }) => (own ? [own.id] : [])));
  return [...career.history.filter(({ id }) => !known.has(id)).map((own) => fromHistory(career, own)), ...listed];
}

export const findFight = (career: Career, date: string, redId: string) =>
  allFights(career).find((fight) => fight.date === date && fight.redId === redId);

/** Lutas já encerradas dentro do jogo, da mais recente para a mais antiga. */
export const pastFights = (career: Career, id: string) =>
  allFights(career)
    .filter((fight) => fight.result !== null && includesFighter(fight, id))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

export const upcomingFight = (career: Career, id: string) =>
  allFights(career).find((fight) => fight.result === null && includesFighter(fight, id));

export function outcomeFor({ result, redId }: Pick<CareerFight, 'result' | 'redId'>, id: string): Outcome | null {
  if (result === null || result === 'draw' || result === 'nc') return result;
  return (result === 'red') === (redId === id) ? 'win' : 'loss';
}

/** Como a luta aconteceu; null enquanto ela não acontece. */
export function storyOf(career: Pick<Career, 'seed' | 'created' | 'athleteId'>, fight: CareerFight): FightStory | null {
  const base = fight.redId === career.athleteId ? career.created?.base : undefined;
  if (fight.own) return tellFight({ ...fight.own, base });
  const outcome = outcomeFor(fight, fight.redId);
  if (!outcome) return null;
  return tellFight({ seed: deriveSeed(career.seed, `bout-${fight.date}-${fight.redId}`), outcome, rounds: fight.rounds, base, ending: fight.ending });
}
