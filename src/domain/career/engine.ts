import { addDays } from '../calendar/gameDate.ts';
import { addOutcome, opposite, type Outcome } from '../fighter/record.ts';
import { createRandom, deriveSeed } from '../random/random.ts';
import { getFighter, type Career, type FightResult } from './career.ts';
import { applyResult, positionOf } from './ladder.ts';
import { scheduleFight } from './matchmaking.ts';

/** Diferença de OVR em que o favorito fica dez vezes mais provável que o azarão. */
const OVR_SCALE = 25;

export const winProbability = (ovr: number, opponentOvr: number) => 1 / (1 + 10 ** ((opponentOvr - ovr) / OVR_SCALE));

export function fightOdds(career: Career): number {
  return winProbability(
    getFighter(career, career.athleteId).ovr,
    getFighter(career, career.nextFight.opponentId).ovr,
  );
}

export const isFightDay = (career: Career) => career.gameDate >= career.nextFight.date;

/** O calendário para no dia da luta até que ela tenha um resultado. */
export const advanceDay = (career: Career): Career =>
  isFightDay(career) ? career : { ...career, gameDate: addDays(career.gameDate, 1) };

export const advanceToFight = (career: Career): Career =>
  isFightDay(career) ? career : { ...career, gameDate: career.nextFight.date };

export type FightChoice = { origin: 'simulated' } | { origin: 'manual'; outcome: Outcome };

/**
 * Fecha a luta marcada. Pedir de novo o resultado de uma luta já encerrada devolve
 * a mesma carreira, então um clique duplo nunca conta duas vezes.
 */
export function resolveFight(career: Career, fightId: string, choice: FightChoice): Career {
  const { nextFight, athleteId, ladder } = career;
  if (nextFight.id !== fightId || !isFightDay(career)) return career;

  const probability = fightOdds(career);
  const seed = deriveSeed(career.seed, nextFight.id);
  const simulated: Outcome = createRandom(seed)() < probability ? 'win' : 'loss';
  const outcome = choice.origin === 'manual' ? choice.outcome : simulated;

  const athlete = getFighter(career, athleteId);
  const opponent = getFighter(career, nextFight.opponentId);
  const nextLadder = applyResult(ladder, athleteId, opponent.id, outcome, nextFight.isTitleFight);
  const result: FightResult = {
    ...nextFight,
    outcome,
    origin: choice.origin,
    winProbability: probability,
    seed,
    positionBefore: positionOf(ladder, athleteId),
    positionAfter: positionOf(nextLadder, athleteId),
  };
  const history = [...career.history, result];
  const scheduleSeed = deriveSeed(career.seed, `schedule-${history.length + 1}`);
  return {
    ...career,
    fighters: {
      ...career.fighters,
      [athlete.id]: { ...athlete, gameRecord: addOutcome(athlete.gameRecord, outcome) },
      [opponent.id]: { ...opponent, gameRecord: addOutcome(opponent.gameRecord, opposite(outcome)) },
    },
    ladder: nextLadder,
    history,
    nextFight: scheduleFight(nextLadder, athleteId, career.gameDate, history, createRandom(scheduleSeed)),
  };
}
