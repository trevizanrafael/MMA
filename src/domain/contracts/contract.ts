import type { GameDate } from '../calendar/gameDate.ts';
import type { Career } from '../career/career.ts';

export interface Contract {
  orgId: string;
  divisionId: string;
  startDate: GameDate;
  /** null enquanto está valendo. */
  endDate: GameDate | null;
  /** Lutas combinadas e lutas já feitas. */
  fights: number;
  fought: number;
  isRenewal: boolean;
}

export interface Offer {
  orgId: string;
  fights: number;
  kind: 'renewal' | 'invite' | 'lastChance';
}

export interface Refusal {
  orgId: string;
  date: GameDate;
}

export const currentContract = ({ contracts }: Pick<Career, 'contracts'>): Contract | null =>
  contracts.findLast(({ endDate }) => endDate === null) ?? null;

/** Sem contrato, o atleta não tem luta marcada e escolhe entre as propostas. */
export const isFreeAgent = ({ nextFight }: Pick<Career, 'nextFight'>) => nextFight === null;

export const fightsLeft = (career: Pick<Career, 'contracts'>) => {
  const contract = currentContract(career);
  return contract ? contract.fights - contract.fought : 0;
};
