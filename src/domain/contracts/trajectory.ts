import type { GameDate } from '../calendar/gameDate.ts';
import type { Career } from '../career/career.ts';
import { addOutcome, EMPTY_RECORD, type FightRecord } from '../fighter/record.ts';

/** Uma passagem por uma liga: contratos seguidos contam como uma só. */
export interface Stint {
  orgId: string;
  divisionId: string;
  startDate: GameDate;
  endDate: GameDate | null;
  record: FightRecord;
  contracts: number;
  /** Vitórias valendo cinturão. */
  titleWins: number;
}

/** Por onde o atleta do jogador passou, da passagem atual para a mais antiga. */
export function trajectoryOf({ contracts, history }: Pick<Career, 'contracts' | 'history'>): Stint[] {
  const stints: Stint[] = [];
  for (const { orgId, divisionId, startDate, endDate } of contracts) {
    const last = stints.at(-1);
    if (last?.orgId === orgId) {
      last.endDate = endDate;
      last.contracts += 1;
    } else stints.push({ orgId, divisionId, startDate, endDate, record: EMPTY_RECORD, contracts: 1, titleWins: 0 });
  }
  for (const fight of history) {
    const stint = stints.findLast(({ orgId, startDate }) => orgId === fight.orgId && startDate <= fight.date);
    if (!stint) continue;
    stint.record = addOutcome(stint.record, fight.outcome);
    if (fight.outcome === 'win' && (fight.isTitleFight || fight.isBmf)) stint.titleWins += 1;
  }
  return stints.reverse();
}
