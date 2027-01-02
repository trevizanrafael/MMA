import { applyResult, positionOf } from '../career/ladder.ts';
import { getDivision, getFighter, type Career } from '../career/career.ts';
import { winProbability } from '../career/odds.ts';
import { addDays, weekday } from '../calendar/gameDate.ts';
import { addOutcome, opposite, type Outcome } from '../fighter/record.ts';
import { createRandom, deriveSeed } from '../random/random.ts';
import { announceCards } from './cards.ts';
import { includesFighter, type Bout, type FightEvent } from './event.ts';
import { CALENDAR_WEEKS, createNextEvent } from './schedule.ts';

// Todas as funções daqui alteram a carreira recebida, que é sempre um rascunho do motor.

export const MONDAY = 1;
/** Resultados de eventos ficam guardados por um ano, para o save não crescer sem limite. */
const KEEP_DAYS = 365;

export function extendCalendar(draft: Career): void {
  const limit = addDays(draft.gameDate, CALENDAR_WEEKS * 7);
  draft.organizations = draft.organizations.map((current) => {
    let org = current;
    while (org.nextEventDate <= limit) {
      const next = createNextEvent(org);
      draft.events.push(next.event);
      org = next.org;
    }
    return org;
  });
  draft.events.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** Registra o resultado nos dois cartéis e o deixa na fila do próximo ranking. */
export function recordBout(draft: Career, event: FightEvent, bout: Bout, result: NonNullable<Bout['result']>): void {
  bout.result = result;
  const isOpen = result === 'draw' || result === 'nc';
  const redOutcome: Outcome = isOpen ? result : result === 'red' ? 'win' : 'loss';
  const sides = [
    [bout.redId, bout.blueId, redOutcome],
    [bout.blueId, bout.redId, opposite(redOutcome)],
  ] as const;
  for (const [id, opponentId, outcome] of sides) {
    const fighter = getFighter(draft, id);
    fighter.gameRecord = addOutcome(fighter.gameRecord, outcome);
    fighter.lastFight = { date: event.date, opponentId, outcome };
  }
  const [winnerId, loserId] = result === 'red' ? [bout.redId, bout.blueId] : [bout.blueId, bout.redId];
  if (bout.isBmf) draft.bmf = { championId: isOpen ? draft.bmf.championId : winnerId, lastDate: event.date };
  if (isOpen) return;
  const { orgId } = event;
  draft.pendingResults.push({ orgId, divisionId: bout.divisionId, winnerId, loserId, isTitleFight: bout.isTitleFight });
}

/** Simula tudo o que ainda não tem resultado no evento. */
export function runEvent(draft: Career, event: FightEvent): void {
  const random = createRandom(deriveSeed(draft.seed, `event-${event.id}`));
  for (const bout of event.bouts) {
    const roll = random();
    if (bout.result !== null) continue;
    const chance = winProbability(getFighter(draft, bout.redId).ovr, getFighter(draft, bout.blueId).ovr);
    recordBout(draft, event, bout, roll < chance ? 'red' : 'blue');
  }
  event.isDone = true;
}

/** Ranking semanal: aplica os resultados na ordem em que aconteceram e mede quem subiu e desceu. */
export function publishRankings(draft: Career): void {
  const before = new Map(draft.divisions.map((division) => [division, division.ladder]));
  for (const { orgId, divisionId, winnerId, loserId, isTitleFight } of draft.pendingResults) {
    const division = getDivision(draft, orgId, divisionId);
    division.ladder = applyResult(division.ladder, winnerId, loserId, 'win', isTitleFight);
  }
  for (const [division, old] of before) {
    division.movement = {};
    if (old === division.ladder) continue;
    for (const id of [...(division.ladder.championId ? [division.ladder.championId] : []), ...division.ladder.order]) {
      const change = positionOf(old, id) - positionOf(division.ladder, id);
      if (change !== 0) division.movement[id] = change;
    }
  }
  draft.pendingResults = [];
  draft.rankingDate = draft.gameDate;
}

/** Abre a semana: calendário, cards novos e descarte do que é antigo demais. */
export function openWeek(draft: Career): void {
  const oldest = addDays(draft.gameDate, -KEEP_DAYS);
  draft.events = draft.events.filter(({ date }) => date >= oldest);
  announceCards(draft, draft.gameDate);
}

/**
 * Avança um dia. Na segunda sai o ranking e `onRankings` roda antes dos novos cards;
 * nos dias de evento, ele acontece, a menos que o atleta do jogador esteja no card.
 */
export function stepDay(draft: Career, onRankings?: () => void): void {
  draft.gameDate = addDays(draft.gameDate, 1);
  if (weekday(draft.gameDate) === MONDAY) {
    publishRankings(draft);
    extendCalendar(draft);
    onRankings?.();
    openWeek(draft);
  }
  for (const event of draft.events) {
    if (event.isDone || event.date !== draft.gameDate) continue;
    if (!event.bouts.some((bout) => includesFighter(bout, draft.athleteId))) runEvent(draft, event);
  }
}
