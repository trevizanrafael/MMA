import type { CreatedAthlete } from '../athlete/profile.ts';
import type { GameDate } from '../calendar/gameDate.ts';
import type { Contract, Offer, Refusal } from '../contracts/contract.ts';
import type { FightEvent, OrgState } from '../events/event.ts';
import type { FixedEnding } from '../fight/ending.ts';
import type { FightRecord, Outcome } from '../fighter/record.ts';
import type { Fighter, FighterKind } from '../world/catalog.ts';

export const CAREER_SCHEMA = 5;

export interface LastFight {
  date: GameDate;
  opponentId: string;
  outcome: Outcome;
}

/** Atleta dentro de uma carreira: os dados reais ficam congelados, e o jogo soma por cima. */
export interface CareerFighter extends Omit<Fighter, 'record'> {
  kind: FighterKind;
  /** Cartel de antes da carreira: verdadeiro nos atletas reais, inventado nos fictícios. */
  realRecord: FightRecord;
  gameRecord: FightRecord;
  /** Última luta dentro do jogo. */
  lastFight: LastFight | null;
}

export interface Ladder {
  championId: string | null;
  /** Todos os outros atletas da divisão, do melhor colocado ao último. */
  order: string[];
}

export interface CareerDivision {
  id: string;
  orgId: string;
  name: string;
  limitKg: number;
  /** Quantos atletas a organização ranqueava de verdade; zero quando não publica ranking. */
  realRankedCount: number;
  ladder: Ladder;
  /** Posições ganhas (+) ou perdidas (-) no último ranking; quem não mudou não aparece. */
  movement: Record<string, number>;
}

export interface ScheduledFight {
  id: string;
  date: GameDate;
  opponentId: string;
  rounds: 3 | 5;
  isTitleFight: boolean;
  isBmf: boolean;
  eventName: string;
}

/** 0 = campeão, 1 em diante = posição na divisão. */
export type Position = number;

export interface FightResult extends ScheduledFight {
  orgId: string;
  divisionId: string;
  outcome: Outcome;
  /** Sorteada, escolhida ou lutada pelo jogador. */
  origin: 'simulated' | 'manual' | 'played';
  /** Final escolhido ou jogado; null deixa a semente contar como foi. */
  ending: FixedEnding | null;
  /** Chance de vitória do atleta mostrada pelo simulador antes da luta. */
  winProbability: number;
  seed: number;
  /** OVR do atleta do jogador na luta e depois dela. */
  ovrBefore: number;
  ovrAfter: number;
  positionBefore: Position;
  positionAfter: Position;
  /** Posição do adversário no dia da luta; null nas lutas de saves antigos. */
  opponentPosition: Position | null;
}

/** Resultado que ainda não entrou no ranking semanal. Empates não mudam posições. */
export interface PendingResult {
  orgId: string;
  divisionId: string;
  winnerId: string;
  loserId: string;
  isTitleFight: boolean;
}

export interface Career {
  schemaVersion: typeof CAREER_SCHEMA;
  saveId: string;
  /** Sobe a cada gravação; impede que duas abas sobrescrevam uma à outra. */
  revision: number;
  datasetVersion: string;
  /** Data dos dados reais que serviram de ponto de partida. */
  dataDate: GameDate;
  athleteId: string;
  /** Só existe quando o atleta foi criado pelo jogador. */
  created: CreatedAthlete | null;
  orgId: string;
  divisionId: string;
  seed: number;
  gameDate: GameDate;
  updatedAt: string;
  rankingDate: GameDate;
  organizations: OrgState[];
  divisions: CareerDivision[];
  /** Cinturão BMF: dono atual e data da última disputa. */
  bmf: { championId: string | null; lastDate: GameDate };
  fighters: Record<string, CareerFighter>;
  /** Calendário em ordem de data, com os eventos passados recentes. */
  events: FightEvent[];
  pendingResults: PendingResult[];
  /** null quando o contrato acabou e o atleta está livre para negociar. */
  nextFight: ScheduledFight | null;
  history: FightResult[];
  /** Do primeiro ao atual. */
  contracts: Contract[];
  /** Propostas na mesa; só existem entre um contrato e outro. */
  offers: Offer[];
  refusals: Refusal[];
}

export const RANKED_LIMIT = 15;

export function getFighter(career: Pick<Career, 'fighters'>, id: string): CareerFighter {
  const fighter = career.fighters[id];
  if (!fighter) throw new Error(`Atleta ausente na carreira: ${id}`);
  return fighter;
}

export function getDivision(career: Pick<Career, 'divisions'>, orgId: string, divisionId: string): CareerDivision {
  const division = career.divisions.find((item) => item.orgId === orgId && item.id === divisionId);
  if (!division) throw new Error(`Divisão ausente na carreira: ${orgId}/${divisionId}`);
  return division;
}

export const ownDivision = (career: Career) => getDivision(career, career.orgId, career.divisionId);

export const isFictionalOrg = (career: Career, orgId: string) =>
  career.organizations.some(({ id, isFictional }) => id === orgId && isFictional);

export const orgNameOf = (career: Career, orgId: string) =>
  career.organizations.find(({ id }) => id === orgId)?.name ?? orgId;

/** "UFC, PFL e ONE Championship": as ligas da carreira que vêm de dados reais. */
export const realOrgNames = ({ organizations }: Career) =>
  new Intl.ListFormat('pt-BR').format(organizations.filter(({ isFictional }) => !isFictional).map(({ name }) => name));

export const totalRecord = ({ realRecord, gameRecord }: CareerFighter): FightRecord => ({
  wins: realRecord.wins + gameRecord.wins,
  losses: realRecord.losses + gameRecord.losses,
  draws: realRecord.draws + gameRecord.draws,
  noContests: realRecord.noContests + gameRecord.noContests,
});
