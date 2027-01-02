import { getFighter, ownDivision, totalRecord, type Career } from '../career/career.ts';
import { positionOf } from '../career/ladder.ts';
import { climbBetween, leagueOf } from './leagues.ts';

export interface Requirement {
  id: 'division' | 'wins' | 'position' | 'beaten' | 'form';
  /** Valor pedido e valor atual; em `position`, menor é melhor. */
  target: number;
  current: number;
  /** Só em `beaten`: o que conta como adversário bem colocado. */
  top?: number;
  isMet: boolean;
}

const LOSING_STREAK = 3;

/** Derrotas seguidas na liga atual, contando da última luta para trás. */
export function losingStreak({ history, orgId }: Pick<Career, 'history' | 'orgId'>): number {
  const here = history.filter((fight) => fight.orgId === orgId);
  const lastOther = here.findLastIndex(({ outcome }) => outcome !== 'loss');
  return here.length - 1 - lastOther;
}
export const isSlumping = (career: Career) => losingStreak(career) >= LOSING_STREAK;

const hasDivision = ({ divisions, divisionId }: Career, orgId: string) =>
  divisions.some((division) => division.orgId === orgId && division.id === divisionId);

/** O que falta para uma liga chamar. Tudo sai do cartel, da posição e de quem o atleta venceu. */
export function requirementsFor(career: Career, orgId: string): Requirement[] {
  if (!hasDivision(career, orgId)) return [{ id: 'division', target: 1, current: 0, isMet: false }];
  const { athleteId, history } = career;
  const { wins } = totalRecord(getFighter(career, athleteId));
  const { minWins } = leagueOf(orgId);
  const requirements: Requirement[] = [];
  if (minWins > 0) requirements.push({ id: 'wins', target: minWins, current: wins, isMet: wins >= minWins });

  const climb = climbBetween(career.orgId, orgId);
  if (!climb) {
    const streak = losingStreak(career);
    // Descer de nível é mais fácil, mas ninguém contrata quem só perde.
    if (leagueOf(orgId).level > 0) requirements.push({ id: 'form', target: LOSING_STREAK + 1, current: streak, isMet: streak <= LOSING_STREAK + 1 });
    return requirements;
  }
  const position = positionOf(ownDivision(career).ladder, athleteId);
  const beaten = new Set(
    history
      .filter((fight) => fight.orgId === career.orgId && fight.outcome === 'win')
      .filter(({ opponentPosition }) => opponentPosition !== null && opponentPosition <= climb.top)
      .map(({ opponentId }) => opponentId),
  ).size;
  requirements.push(
    { id: 'position', target: climb.position, current: position, isMet: position <= climb.position },
    { id: 'beaten', target: climb.beaten, current: beaten, top: climb.top, isMet: beaten >= climb.beaten },
  );
  return requirements;
}

export const isEligible = (career: Career, orgId: string) => requirementsFor(career, orgId).every(({ isMet }) => isMet);
