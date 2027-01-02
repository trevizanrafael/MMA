import { offerBackyardFight } from '../athlete/backyard.ts';
import type { AthleteProfile } from '../athlete/profile.ts';
import { CREATED_ID, REGIONAL_ORG, withRegionalLeague } from '../athlete/regionalLeague.ts';
import { firstEventDate } from '../events/schedule.ts';
import { leagueOf } from '../contracts/leagues.ts';
import { extendCalendar, openWeek } from '../events/week.ts';
import { EMPTY_RECORD } from '../fighter/record.ts';
import type { Catalog, Division } from '../world/catalog.ts';
import { CAREER_SCHEMA, type Career, type CareerFighter, type Ladder } from './career.ts';
import { schedulePlayerFight } from './matchmaking.ts';

interface NewCareer {
  catalog: Catalog;
  division: Division;
  athleteId: string;
  saveId: string;
  seed: number;
  updatedAt: string;
}

/** Depois dos ranqueados reais, os demais entram por OVR (empate: ordem alfabética do id). */
export function initialLadder({ championId, ranked, roster }: Division, fighters: Catalog['fighters']): Ladder {
  const placed = new Set([championId, ...ranked]);
  const ovr = (id: string) => fighters[id]?.ovr ?? 0;
  const rest = roster.filter((id) => !placed.has(id)).sort((a, b) => ovr(b) - ovr(a) || (a < b ? -1 : 1));
  return { championId, order: [...ranked, ...rest] };
}

/** Mundo sem calendário nem luta marcada: base da carreira nova e da conversão de saves antigos. */
export function createWorld({ catalog, division, athleteId, saveId, seed, updatedAt }: NewCareer): Career {
  if (!division.roster.includes(athleteId)) throw new Error('Atleta não pertence à divisão');
  const fighters: Record<string, CareerFighter> = {};
  for (const { record, ...rest } of Object.values(catalog.fighters)) {
    fighters[rest.id] = { ...rest, kind: rest.kind ?? 'real', realRecord: record, gameRecord: EMPTY_RECORD, lastFight: null };
  }
  return {
    schemaVersion: CAREER_SCHEMA,
    saveId,
    revision: 0,
    datasetVersion: catalog.datasetVersion,
    dataDate: catalog.fetchedAt,
    athleteId,
    created: null,
    orgId: division.orgId,
    divisionId: division.id,
    seed,
    gameDate: catalog.fetchedAt,
    updatedAt,
    rankingDate: catalog.fetchedAt,
    organizations: catalog.organizations.map(({ id, name, isFictional = false }) => ({
      id,
      name,
      isFictional,
      eventCount: 0,
      nextEventDate: firstEventDate(id, catalog.fetchedAt),
    })),
    divisions: catalog.divisions.map((item) => ({
      id: item.id,
      orgId: item.orgId,
      name: item.name,
      limitKg: item.limitKg,
      realRankedCount: catalog.organizations.some(({ id, isFictional }) => id === item.orgId && isFictional) ? 0 : item.ranked.length,
      ladder: initialLadder(item, catalog.fighters),
      movement: {},
    })),
    bmf: { championId: catalog.bmfChampionId ?? null, lastDate: catalog.fetchedAt },
    fighters,
    events: [],
    pendingResults: [],
    nextFight: null,
    history: [],
    contracts: [],
    offers: [],
    refusals: [],
  };
}

/** Copia o mundo inteiro para dentro da carreira: atualizar o catálogo não a afeta mais. */
export function createCareer(input: NewCareer): Career {
  const career = createWorld(input);
  const { orgId, divisionId, gameDate } = career;
  career.contracts.push({
    orgId,
    divisionId,
    startDate: gameDate,
    endDate: null,
    fights: leagueOf(orgId).fights,
    fought: 0,
    isRenewal: false,
  });
  extendCalendar(career);
  career.nextFight = schedulePlayerFight(career);
  openWeek(career);
  return career;
}

interface NewAthlete extends Pick<NewCareer, 'catalog' | 'saveId' | 'seed' | 'updatedAt'> {
  profile: AthleteProfile;
  divisionId: string;
}

/** Atleta criado: o mundo real inteiro, mais a liga regional, começando pelo fundo de quintal. */
export function createAthleteCareer({ catalog, profile, divisionId, ...save }: NewAthlete): Career {
  const world = withRegionalLeague(catalog, profile, divisionId, save.seed);
  const division = world.divisions.find(({ id, orgId }) => orgId === REGIONAL_ORG && id === divisionId);
  if (!division) throw new Error(`Categoria desconhecida: ${divisionId}`);
  const career = createCareer({ ...save, catalog: world, division, athleteId: CREATED_ID });
  career.created = { ...profile, backyard: [], isPro: false };
  career.created.backyard.push(offerBackyardFight(career));
  return career;
}
