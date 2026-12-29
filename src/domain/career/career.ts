import type { GameDate } from '../calendar/gameDate.ts';
import type { FightRecord, Outcome } from '../fighter/record.ts';
import type { Fighter } from '../world/catalog.ts';

export const CAREER_SCHEMA = 1;

/** Atleta dentro de uma carreira: os dados reais ficam congelados, e o jogo soma por cima. */
export interface CareerFighter extends Omit<Fighter, 'record'> {
  realRecord: FightRecord;
  gameRecord: FightRecord;
}

export interface Ladder {
  championId: string | null;
  /** Todos os outros atletas da divisão, do melhor colocado ao último. */
  order: string[];
}

export interface ScheduledFight {
  id: string;
  date: GameDate;
  opponentId: string;
  rounds: 3 | 5;
  isTitleFight: boolean;
}

/** 0 = campeão, 1 em diante = posição na divisão. */
export type Position = number;

export interface FightResult extends ScheduledFight {
  outcome: Outcome;
  origin: 'simulated' | 'manual';
  /** Chance de vitória do atleta mostrada pelo simulador antes da luta. */
  winProbability: number;
  seed: number;
  positionBefore: Position;
  positionAfter: Position;
}

export interface Career {
  schemaVersion: typeof CAREER_SCHEMA;
  saveId: string;
  /** Sobe a cada gravação; impede que duas abas sobrescrevam uma à outra. */
  revision: number;
  datasetVersion: string;
  /** Data dos dados reais que serviram de ponto de partida. */
  dataDate: GameDate;
  orgName: string;
  division: { name: string; limitKg: number };
  /** Quantos atletas a organização ranqueava de verdade; zero quando não publica ranking. */
  realRankedCount: number;
  athleteId: string;
  seed: number;
  gameDate: GameDate;
  updatedAt: string;
  fighters: Record<string, CareerFighter>;
  ladder: Ladder;
  nextFight: ScheduledFight;
  history: FightResult[];
}

export const RANKED_LIMIT = 15;

export function getFighter(career: Career, id: string): CareerFighter {
  const fighter = career.fighters[id];
  if (!fighter) throw new Error(`Atleta ausente na carreira: ${id}`);
  return fighter;
}

export const totalRecord = ({ realRecord, gameRecord }: CareerFighter): FightRecord => ({
  wins: realRecord.wins + gameRecord.wins,
  losses: realRecord.losses + gameRecord.losses,
  draws: realRecord.draws + gameRecord.draws,
  noContests: realRecord.noContests + gameRecord.noContests,
});
