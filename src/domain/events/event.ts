import type { GameDate } from '../calendar/gameDate.ts';

export type EventTier = 'fightNight' | 'main' | 'historic';

export interface Bout {
  divisionId: string;
  redId: string;
  blueId: string;
  isTitleFight: boolean;
  rounds: 3 | 5;
  /** null enquanto não aconteceu. */
  result: 'red' | 'blue' | 'draw' | null;
}

export interface FightEvent {
  id: string;
  orgId: string;
  name: string;
  tier: EventTier;
  date: GameDate;
  /** Da luta principal para a primeira da noite. Vazio até o card ser anunciado. */
  bouts: Bout[];
  isDone: boolean;
}

export interface OrgState {
  id: string;
  name: string;
  /** Eventos já criados, inclusive os futuros. */
  eventCount: number;
  nextEventDate: GameDate;
}

export const includesFighter = (bout: Bout, id: string) => bout.redId === id || bout.blueId === id;
