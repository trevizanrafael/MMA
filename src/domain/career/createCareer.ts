import { EMPTY_RECORD } from '../fighter/record.ts';
import { createRandom, deriveSeed } from '../random/random.ts';
import type { Catalog, Division } from '../world/catalog.ts';
import { CAREER_SCHEMA, type Career, type CareerFighter, type Ladder } from './career.ts';
import { scheduleFight } from './matchmaking.ts';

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

/** Copia a divisão inteira para dentro da carreira: atualizar o catálogo não a afeta mais. */
export function createCareer({ catalog, division, athleteId, saveId, seed, updatedAt }: NewCareer): Career {
  if (!division.roster.includes(athleteId)) throw new Error('Atleta não pertence à divisão');
  const fighters: Record<string, CareerFighter> = {};
  for (const id of division.roster) {
    const fighter = catalog.fighters[id];
    if (!fighter) throw new Error(`Atleta sem cadastro: ${id}`);
    const { record, ...rest } = fighter;
    fighters[id] = { ...rest, realRecord: record, gameRecord: EMPTY_RECORD };
  }
  const ladder = initialLadder(division, catalog.fighters);
  const orgName = catalog.organizations.find(({ id }) => id === division.orgId)?.name ?? division.orgId;
  return {
    schemaVersion: CAREER_SCHEMA,
    saveId,
    revision: 0,
    datasetVersion: catalog.datasetVersion,
    dataDate: catalog.fetchedAt,
    orgName,
    division: { name: division.name, limitKg: division.limitKg },
    realRankedCount: division.ranked.length,
    athleteId,
    seed,
    gameDate: catalog.fetchedAt,
    updatedAt,
    fighters,
    ladder,
    nextFight: scheduleFight(ladder, athleteId, catalog.fetchedAt, [], createRandom(deriveSeed(seed, 'schedule-1'))),
    history: [],
  };
}
