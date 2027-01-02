import type { GameDate } from '../../domain/calendar/gameDate';
import type { CareerFighter, FightResult, Ladder } from '../../domain/career/career';
import { createWorld } from '../../domain/career/createCareer';
import { schedulePlayerFight } from '../../domain/career/matchmaking';
import { createNextEvent } from '../../domain/events/schedule';
import { extendCalendar, openWeek } from '../../domain/events/week';
import type { Catalog } from '../../domain/world/catalog';
import { legacyContract } from './migrateV4';
import { parseCareer, type ParsedCareer } from './careerFormat';
import { CAREER, FIGHTER, isCount, isLadder, isListOf, isMapOf, isNumber, isText, matches, RESULT } from './shape';

/** Save da v0.2: só a divisão do jogador, sem eventos nem outras organizações. */
interface CareerV1 {
  saveId: string;
  revision: number;
  datasetVersion: string;
  dataDate: GameDate;
  orgName: string;
  division: { name: string; limitKg: number };
  realRankedCount: number;
  athleteId: string;
  seed: number;
  gameDate: GameDate;
  updatedAt: string;
  fighters: Record<string, Omit<CareerFighter, 'lastFight' | 'kind'>>;
  ladder: Ladder;
  history: Omit<FightResult, 'eventName' | 'isBmf' | 'ovrBefore' | 'ovrAfter'>[];
}

const hasV1Shape = matches({
  ...CAREER,
  orgName: isText,
  division: matches({ name: isText, limitKg: isNumber }),
  realRankedCount: isCount,
  fighters: isMapOf(matches(FIGHTER)),
  ladder: isLadder,
  history: isListOf(matches(RESULT)),
});

/**
 * Mantém atleta, cartéis, ranking, data e histórico, e monta em volta o mundo que não existia.
 * A luta que estava marcada é trocada por uma nova, já dentro de um evento.
 */
function convert(old: CareerV1, catalog: Catalog) {
  const organization = catalog.organizations.find(({ name }) => name === old.orgName);
  const division = catalog.divisions.find(
    ({ orgId, name }) => orgId === organization?.id && name === old.division.name,
  );
  if (!division) return null;

  const world = createWorld({
    catalog,
    // O atleta pode ter saído do catálogo desde então; no save ele continua.
    division: { ...division, roster: [old.athleteId] },
    athleteId: old.athleteId,
    saveId: old.saveId,
    seed: old.seed,
    updatedAt: old.updatedAt,
  });

  const lastResult = old.history.at(-1);
  for (const fighter of Object.values(old.fighters)) world.fighters[fighter.id] = { ...fighter, kind: 'real', lastFight: null };
  const athlete = world.fighters[old.athleteId];
  if (athlete && lastResult) {
    const { date, opponentId, outcome } = lastResult;
    athlete.lastFight = { date, opponentId, outcome };
  }
  const { championId, order } = old.ladder;
  const placed = new Set([championId, ...order]);
  world.divisions = world.divisions.map((item) =>
    item.id === division.id && item.orgId === division.orgId
      ? {
          ...item,
          realRankedCount: old.realRankedCount,
          ladder: { championId, order: [...order, ...division.roster.filter((id) => !placed.has(id))] },
        }
      : item,
  );
  Object.assign(world, {
    revision: old.revision,
    datasetVersion: old.datasetVersion,
    dataDate: old.dataDate,
    gameDate: old.gameDate,
    rankingDate: old.gameDate,
    history: old.history.map((fight) => ({
      ...fight,
      isBmf: false,
      eventName: '',
      orgId: division.orgId,
      divisionId: division.id,
      ending: null,
      opponentPosition: null,
      ovrBefore: old.fighters[old.athleteId]?.ovr ?? 0,
      ovrAfter: old.fighters[old.athleteId]?.ovr ?? 0,
    })),
  });
  world.contracts = [legacyContract(world)];
  // Os eventos que caberiam no período já jogado contam só na numeração.
  world.organizations = world.organizations.map((current) => {
    let org = current;
    while (org.nextEventDate <= world.gameDate) org = createNextEvent(org).org;
    return org;
  });
  extendCalendar(world);
  world.nextFight = schedulePlayerFight(world);
  openWeek(world);
  return world;
}

export function migrateV1(data: unknown, catalog: Catalog): ParsedCareer {
  if (!hasV1Shape(data)) return { ok: false, reason: 'invalid' };
  try {
    return parseCareer(convert(data as CareerV1, catalog));
  } catch {
    // Referência quebrada no arquivo antigo: trata como danificado, sem apagar nada.
    return { ok: false, reason: 'invalid' };
  }
}
