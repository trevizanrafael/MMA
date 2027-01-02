import type { GameDate } from '../calendar/gameDate.ts';

export type EventTier = 'fightNight' | 'main' | 'historic';

export interface Bout {
  divisionId: string;
  redId: string;
  blueId: string;
  /** Cinturão da divisão em jogo. */
  isTitleFight: boolean;
  /** Cinturão BMF em jogo; não vale posição de campeão na divisão. */
  isBmf: boolean;
  rounds: 3 | 5;
  /** null enquanto não aconteceu. */
  result: 'red' | 'blue' | 'draw' | 'nc' | null;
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
  isFictional: boolean;
  /** Eventos já criados, inclusive os futuros. */
  eventCount: number;
  nextEventDate: GameDate;
}

/** Limite de cinturões por evento, contando o BMF. */
export const MAX_BELTS = 3;
export const hasBelt = ({ isTitleFight, isBmf }: Pick<Bout, 'isTitleFight' | 'isBmf'>) => isTitleFight || isBmf;

const MAIN_CARD = 5;
/** Cards curtos têm só card principal. */
const MIN_FOR_PRELIMS = 8;

/** Separa o card, que vem da luta principal para a primeira da noite. */
export function splitCard(bouts: readonly Bout[]): { main: Bout[]; prelims: Bout[] } {
  const size = bouts.length < MIN_FOR_PRELIMS ? bouts.length : MAIN_CARD;
  return { main: bouts.slice(0, size), prelims: bouts.slice(size) };
}

export const includesFighter = (bout: Bout, id: string) => bout.redId === id || bout.blueId === id;
