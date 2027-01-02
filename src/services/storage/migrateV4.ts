import type { BackyardFight, CreatedAthlete } from '../../domain/athlete/profile';
import { CAREER_SCHEMA, type Career, type FightResult, type ScheduledFight } from '../../domain/career/career';
import { createWorld } from '../../domain/career/createCareer';
import type { Contract } from '../../domain/contracts/contract';
import { createNextEvent } from '../../domain/events/schedule';
import { extendCalendar } from '../../domain/events/week';
import type { Catalog } from '../../domain/world/catalog';
import { parseCareer, type ParsedCareer } from './careerFormat';

/** O save da v0.3.0: uma liga só por carreira, sem contratos nem final de luta detalhado. */
export interface CareerV4 extends Omit<Career, 'schemaVersion' | 'created' | 'nextFight' | 'history' | 'contracts' | 'offers' | 'refusals'> {
  schemaVersion: 4;
  created: (Omit<CreatedAthlete, 'backyard'> & { backyard: Omit<BackyardFight, 'ending'>[] }) | null;
  nextFight: ScheduledFight;
  history: Omit<FightResult, 'orgId' | 'divisionId' | 'ending' | 'opponentPosition'>[];
}

/** Lutas que faltam no contrato de quem já estava no meio da carreira. */
const FIGHTS_LEFT = 3;

export const legacyContract = ({ orgId, divisionId, dataDate, history }: Pick<Career, 'orgId' | 'divisionId' | 'dataDate'> & { history: unknown[] }): Contract => ({
  orgId,
  divisionId,
  startDate: dataDate,
  endDate: null,
  fights: history.length + FIGHTS_LEFT,
  fought: history.length,
  isRenewal: false,
});

/** Ligas que entraram no jogo depois que a carreira começou. Quem já estava nela não muda. */
function addNewLeagues(career: Career, catalog: Catalog): void {
  const known = new Set(career.organizations.map(({ id }) => id));
  const added = catalog.organizations.filter(({ id }) => !known.has(id));
  const divisions = catalog.divisions.filter(({ orgId }) => added.some(({ id }) => id === orgId));
  const [division] = divisions;
  if (!division) return;
  const ids = new Set(divisions.flatMap(({ roster }) => roster));
  const fighters = Object.fromEntries(Object.entries(catalog.fighters).filter(([id]) => ids.has(id)));
  const world = createWorld({
    catalog: { ...catalog, organizations: added, divisions, fighters, bmfChampionId: null },
    division,
    athleteId: division.roster[0] ?? '',
    saveId: career.saveId,
    seed: career.seed,
    updatedAt: career.updatedAt,
  });
  career.organizations.push(
    ...world.organizations.map((current) => {
      let org = current;
      // Os eventos que caberiam no período já jogado contam só na numeração.
      while (org.nextEventDate <= career.gameDate) org = createNextEvent(org).org;
      return org;
    }),
  );
  career.divisions.push(...world.divisions);
  career.fighters = { ...world.fighters, ...career.fighters };
  extendCalendar(career);
}

export function migrateV4(data: unknown, catalog: Catalog): ParsedCareer {
  try {
    const old = structuredClone(data) as CareerV4;
    const { orgId, divisionId } = old;
    const career: Career = {
      ...old,
      schemaVersion: CAREER_SCHEMA,
      created: old.created && { ...old.created, backyard: old.created.backyard.map((fight) => ({ ...fight, ending: null })) },
      history: old.history.map((fight) => ({ ...fight, orgId, divisionId, ending: null, opponentPosition: null })),
      contracts: [legacyContract(old)],
      offers: [],
      refusals: [],
    };
    addNewLeagues(career, catalog);
    return parseCareer(career);
  } catch {
    // Campo ausente ou de outro tipo: o arquivo está danificado.
    return { ok: false, reason: 'invalid' };
  }
}
