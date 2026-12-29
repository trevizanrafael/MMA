import { addDays } from '../calendar/gameDate.ts';
import { bookedFighters } from '../events/cards.ts';
import { includesFighter, type FightEvent } from '../events/event.ts';
import { createRandom, deriveSeed, randomInt, type Random } from '../random/random.ts';
import { ownDivision, type Career, type ScheduledFight } from './career.ts';
import { positionOf } from './ladder.ts';

const TITLE_CONTENDERS = 3;
const CHALLENGERS = 5;
/** Quanto maior a posição, mais longe se pode subir de uma vez. */
const CLIMB_RATE = 0.3;
const MIN_CLIMB = 3;
const MAX_DROP = 2;
const DEFEND_CHANCE = 0.2;
const REST_DAYS = { min: 42, max: 84 };

function pick(random: Random, candidates: readonly string[]): string | undefined {
  return candidates[randomInt(random, 0, candidates.length - 1)];
}

function chooseOpponent(career: Career, random: Random): { opponentId: string; isTitleFight: boolean } {
  const { athleteId, history } = career;
  const { ladder } = ownDivision(career);
  const { championId, order } = ladder;
  const last = history.at(-1);
  const booked = bookedFighters(career);
  const available = (ids: readonly string[]) => {
    const free = ids.filter((id) => !booked.has(id));
    const fresh = free.filter((id) => id !== last?.opponentId);
    return fresh.length > 0 ? fresh : free;
  };

  const index = championId === athleteId ? 0 : positionOf(ladder, athleteId) - 1;
  if (championId === athleteId) {
    const opponentId = pick(random, available(order.slice(0, CHALLENGERS)));
    if (opponentId) return { opponentId, isTitleFight: true };
  } else if (last?.outcome === 'win' && index < TITLE_CONTENDERS) {
    // A vez é do jogador: se o campeão já tinha luta anunciada, ela é cancelada.
    const rival = championId ?? available(order)[0];
    if (rival) return { opponentId: rival, isTitleFight: true };
  } else {
    const climb = Math.max(MIN_CLIMB, Math.round(index * CLIMB_RATE));
    const above = available(order.slice(Math.max(0, index - climb), index));
    const below = available(order.slice(index + 1, index + 1 + MAX_DROP));
    const goesUp = above.length > 0 && (below.length === 0 || random() >= DEFEND_CHANCE);
    const opponentId = pick(random, goesUp ? above : below);
    if (opponentId) return { opponentId, isTitleFight: false };
  }
  // Todos por perto ocupados: vale o livre mais próximo ou, em último caso, o próprio vizinho.
  const byDistance = order
    .map((id, position) => ({ id, distance: Math.abs(position - index) }))
    .filter(({ id }) => id !== athleteId)
    .sort((a, b) => a.distance - b.distance)
    .map(({ id }) => id);
  const opponentId = available(byDistance)[0] ?? byDistance[0];
  if (!opponentId) throw new Error('Divisão sem oponente disponível');
  return { opponentId, isTitleFight: championId === athleteId };
}

/** Cinturão só vai para evento grande; as outras lutas, para qualquer evento da organização. */
function chooseEvent(career: Career, isTitleFight: boolean, random: Random): FightEvent {
  const earliest = addDays(career.gameDate, REST_DAYS.min);
  const latest = addDays(career.gameDate, REST_DAYS.max);
  const upcoming = career.events.filter(
    ({ orgId, isDone, date }) => orgId === career.orgId && !isDone && date >= earliest,
  );
  const candidates = isTitleFight
    ? upcoming.filter(({ tier }) => tier !== 'fightNight').slice(0, 1)
    : upcoming.filter(({ date }) => date <= latest);
  const pool = candidates.length > 0 ? candidates : upcoming.slice(0, 1);
  const event = pool[randomInt(random, 0, pool.length - 1)];
  if (!event) throw new Error('Calendário sem evento disponível');
  return event;
}

/** Marca a próxima luta do jogador no card de um evento. Altera a carreira recebida (rascunho). */
export function schedulePlayerFight(draft: Career): ScheduledFight {
  const number = draft.history.length + 1;
  const random = createRandom(deriveSeed(draft.seed, `schedule-${number}`));
  const { opponentId, isTitleFight } = chooseOpponent(draft, random);
  for (const event of draft.events) {
    if (!event.isDone) event.bouts = event.bouts.filter((bout) => !includesFighter(bout, opponentId));
  }
  if (isTitleFight) {
    // Só pode existir uma disputa por vez em cada divisão.
    for (const event of draft.events) {
      if (event.isDone || event.orgId !== draft.orgId) continue;
      event.bouts = event.bouts.filter((bout) => !(bout.isTitleFight && bout.divisionId === draft.divisionId));
    }
  }
  const event = chooseEvent(draft, isTitleFight, random);
  const rounds = isTitleFight ? 5 : 3;
  event.bouts.unshift({
    divisionId: draft.divisionId,
    redId: draft.athleteId,
    blueId: opponentId,
    isTitleFight,
    rounds,
    result: null,
  });
  return { id: `fight-${number}`, date: event.date, opponentId, rounds, isTitleFight, eventName: event.name };
}
