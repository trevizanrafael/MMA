export interface FightRecord {
  wins: number;
  losses: number;
  draws: number;
  noContests: number;
}

/** `nc`: luta sem resultado. */
export type Outcome = 'win' | 'loss' | 'draw' | 'nc';

export const RESULT_FOR_RED = { win: 'red', loss: 'blue', draw: 'draw', nc: 'nc' } as const;

export const EMPTY_RECORD: FightRecord = { wins: 0, losses: 0, draws: 0, noContests: 0 };

/** Cartel no formato usual: vitórias-derrotas-empates, com lutas sem resultado (NC) à parte. */
export function formatRecord({ wins, losses, draws, noContests }: FightRecord): string {
  const base = `${wins}-${losses}-${draws}`;
  return noContests > 0 ? `${base} (${noContests}\u00a0NC)` : base;
}

export function addOutcome(record: FightRecord, outcome: Outcome): FightRecord {
  switch (outcome) {
    case 'win':
      return { ...record, wins: record.wins + 1 };
    case 'loss':
      return { ...record, losses: record.losses + 1 };
    case 'draw':
      return { ...record, draws: record.draws + 1 };
    case 'nc':
      return { ...record, noContests: record.noContests + 1 };
  }
}

export function opposite(outcome: Outcome): Outcome {
  if (outcome === 'draw' || outcome === 'nc') return outcome;
  return outcome === 'win' ? 'loss' : 'win';
}
