export interface FightRecord {
  wins: number;
  losses: number;
  draws: number;
}

/** Cartel no formato usual: vitórias-derrotas-empates. */
export const formatRecord = ({ wins, losses, draws }: FightRecord) => `${wins}-${losses}-${draws}`;
