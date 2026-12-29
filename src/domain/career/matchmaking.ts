import { addDays, weekday, type GameDate } from '../calendar/gameDate.ts';
import { randomInt, type Random } from '../random/random.ts';
import type { FightResult, Ladder, ScheduledFight } from './career.ts';
import { positionOf } from './ladder.ts';

const TITLE_CONTENDERS = 3;
const CHALLENGERS = 5;
/** Quanto maior a posição, mais longe se pode subir de uma vez. */
const CLIMB_RATE = 0.3;
const MIN_CLIMB = 3;
const MAX_DROP = 2;
const DEFEND_CHANCE = 0.2;
const REST_DAYS = { min: 49, max: 84 };
const SATURDAY = 6;

function nextSaturday(date: GameDate): GameDate {
  return addDays(date, (SATURDAY - weekday(date) + 7) % 7);
}

function pick(random: Random, candidates: readonly string[], lastOpponentId: string | undefined): string {
  const fresh = candidates.filter((id) => id !== lastOpponentId);
  const pool = fresh.length > 0 ? fresh : candidates;
  const chosen = pool[randomInt(random, 0, pool.length - 1)];
  if (!chosen) throw new Error('Divisão sem oponente disponível');
  return chosen;
}

function chooseOpponent(ladder: Ladder, athleteId: string, last: FightResult | undefined, random: Random) {
  const { championId, order } = ladder;
  if (championId === athleteId) {
    return { opponentId: pick(random, order.slice(0, CHALLENGERS), last?.opponentId), isTitleFight: true };
  }
  const index = positionOf(ladder, athleteId) - 1;
  const earnedShot = last?.outcome === 'win' && index < TITLE_CONTENDERS;
  if (earnedShot) {
    // Com o cinturão vago, a disputa é contra o melhor colocado disponível.
    const rival = championId ?? order.find((id) => id !== athleteId);
    if (rival) return { opponentId: rival, isTitleFight: true };
  }
  const climb = Math.max(MIN_CLIMB, Math.round(index * CLIMB_RATE));
  const above = order.slice(Math.max(0, index - climb), index);
  const below = order.slice(index + 1, index + 1 + MAX_DROP);
  const goesUp = above.length > 0 && (below.length === 0 || random() >= DEFEND_CHANCE);
  return { opponentId: pick(random, goesUp ? above : below, last?.opponentId), isTitleFight: false };
}

export function scheduleFight(
  ladder: Ladder,
  athleteId: string,
  from: GameDate,
  history: readonly FightResult[],
  random: Random,
): ScheduledFight {
  const { opponentId, isTitleFight } = chooseOpponent(ladder, athleteId, history.at(-1), random);
  return {
    id: `fight-${history.length + 1}`,
    date: nextSaturday(addDays(from, randomInt(random, REST_DAYS.min, REST_DAYS.max))),
    opponentId,
    rounds: isTitleFight ? 5 : 3,
    isTitleFight,
  };
}
