import { daysBetween, weekday } from '../calendar/gameDate.ts';
import { includesFighter } from '../events/event.ts';
import { MONDAY, recordBout, runEvent, stepDay } from '../events/week.ts';
import type { FightChoice } from '../fight/choice.ts';
import { RESULT_FOR_RED, type Outcome } from '../fighter/record.ts';
import { createRandom, deriveSeed } from '../random/random.ts';
import { getFighter, ownDivision, type Career, type FightResult } from './career.ts';
import { ovrAfterFight } from './growth.ts';
import { positionOf } from './ladder.ts';
import { schedulePlayerFight } from './matchmaking.ts';
import { winProbability } from './odds.ts';

// Cada função pública trabalha numa cópia e nunca altera a carreira recebida.

export function fightOdds(career: Career): number {
  return winProbability(
    getFighter(career, career.athleteId).ovr,
    getFighter(career, career.nextFight.opponentId).ovr,
  );
}

export const isFightDay = (career: Career) => career.gameDate >= career.nextFight.date;

/** Anda até `shouldStop`, sem nunca passar do dia da luta do jogador. */
function advanceUntil(career: Career, shouldStop: (draft: Career) => boolean): Career {
  if (isFightDay(career)) return career;
  const draft = structuredClone(career);
  do stepDay(draft);
  while (!isFightDay(draft) && !shouldStop(draft));
  return draft;
}

export const advanceDay = (career: Career) => advanceUntil(career, () => true);
export const isFightWeek = ({ gameDate, nextFight }: Career) => daysBetween(gameDate, nextFight.date) < 7;

/** Para na segunda-feira da semana da luta, com o card já fechado. */
export const advanceToFightWeek = (career: Career) =>
  advanceUntil(career, isFightWeek);

export const advanceToFight = (career: Career) => advanceUntil(career, () => false);
export const advanceToNextEvent = (career: Career) =>
  advanceUntil(career, ({ events, gameDate }) => events.some(({ date }) => date === gameDate));

/**
 * Fecha a luta marcada, roda o resto do evento e segue até a segunda-feira, quando sai o
 * ranking e a próxima luta é marcada. Pedir de novo o resultado de uma luta já encerrada
 * devolve a mesma carreira, então um clique duplo nunca conta duas vezes.
 */
export function resolveFight(career: Career, fightId: string, choice: FightChoice): Career {
  const { nextFight, athleteId } = career;
  if (nextFight.id !== fightId || !isFightDay(career)) return career;
  const draft = structuredClone(career);
  const event = draft.events.find(({ date, orgId }) => date === nextFight.date && orgId === career.orgId);
  const bout = event?.bouts.find((item) => includesFighter(item, athleteId));
  if (!event || !bout) throw new Error('Luta marcada fora do calendário');

  const probability = fightOdds(career);
  const seed = deriveSeed(career.seed, nextFight.id);
  const simulated: Outcome = createRandom(seed)() < probability ? 'win' : 'loss';
  const outcome = choice.origin === 'manual' ? choice.outcome : simulated;
  recordBout(draft, event, bout, RESULT_FOR_RED[outcome]);
  runEvent(draft, event);

  const athlete = getFighter(draft, athleteId);
  const ovrBefore = athlete.ovr;
  athlete.ovr = ovrAfterFight(ovrBefore, getFighter(career, nextFight.opponentId).ovr, outcome);

  const result: FightResult = {
    ...nextFight,
    outcome,
    origin: choice.origin,
    winProbability: probability,
    seed,
    ovrBefore,
    ovrAfter: athlete.ovr,
    positionBefore: positionOf(ownDivision(career).ladder, athleteId),
    positionAfter: 0,
  };
  do {
    stepDay(draft, () => {
      result.positionAfter = positionOf(ownDivision(draft).ladder, athleteId);
      draft.history.push(result);
      draft.nextFight = schedulePlayerFight(draft);
    });
  } while (weekday(draft.gameDate) !== MONDAY);
  return draft;
}
