import type { FightRecord } from '../fighter/record.ts';
import { createRandom, deriveSeed, pick, randomInt, type Random } from '../random/random.ts';
import type { Catalog, Division, Fighter } from '../world/catalog.ts';
import { inventName, NICKNAMES } from './names.ts';
import { fullName, type AthleteProfile } from './profile.ts';

export const REGIONAL_ORG = 'vira-lata';
export const REGIONAL_NAME = 'Circuito Vira-Lata';
export const CREATED_ID = 'meu-lutador';
/** OVR de quem o jogador cria, igual para todo mundo: estreante no fim da fila regional. */
export const STARTING_OVR = 56;

const RIVALS = 14;
const CHAMPION_OVR = 68;
const OVR_STEP = 1.3;
const NO_RECORD: FightRecord = { wins: 0, losses: 0, draws: 0, noContests: 0 };

/** As categorias do UFC, que são as mais conhecidas, servem de molde para a liga regional. */
export const regionalDivisions = (catalog: Catalog) =>
  catalog.divisions.filter(({ orgId }) => orgId === catalog.organizations[0]?.id);

function createRival(random: Random, id: string, rank: number, taken: Set<string>, isWoman: boolean, country: string): Fighter {
  let person = inventName(random, isWoman, country);
  while (taken.has(person.name)) person = inventName(random, isWoman, country);
  taken.add(person.name);
  const fights = randomInt(random, 4, 14);
  // Do campeão, que quase não perde, ao último, que perde mais do que ganha.
  const losses = Math.round(fights * (0.1 + (rank / RIVALS) * 0.5));
  return {
    id,
    ...person,
    nickname: random() < 0.6 ? pick(random, NICKNAMES) : null,
    age: randomInt(random, 19, 37),
    heightCm: null,
    record: { wins: fights - losses, losses, draws: random() < 0.1 ? 1 : 0, noContests: 0 },
    ovr: Math.round(CHAMPION_OVR - rank * OVR_STEP),
    kind: 'fictional',
  };
}

/** Catálogo real mais uma liga fictícia, com o atleta criado em último na categoria dele. */
export function withRegionalLeague(catalog: Catalog, profile: AthleteProfile, divisionId: string, seed: number): Catalog {
  const fighters = { ...catalog.fighters };
  const taken = new Set([fullName(profile), ...Object.values(fighters).map(({ name }) => name)]);
  const divisions = regionalDivisions(catalog).map((model): Division => {
    const random = createRandom(deriveSeed(seed, `regional-${model.id}`));
    const ids = Array.from({ length: RIVALS }, (_, rank) => `${REGIONAL_ORG}-${model.id}-${rank + 1}`);
    ids.forEach((id, rank) => {
      fighters[id] = createRival(random, id, rank, taken, model.id.startsWith('womens-'), profile.origin.country);
    });
    const [championId = null, ...ranked] = ids;
    if (model.id === divisionId) ranked.push(CREATED_ID);
    return { ...model, orgId: REGIONAL_ORG, championId, ranked, roster: [...ids, ...(model.id === divisionId ? [CREATED_ID] : [])] };
  });
  fighters[CREATED_ID] = {
    id: CREATED_ID,
    name: fullName(profile),
    nickname: profile.nickname,
    country: profile.origin.country,
    age: profile.age,
    heightCm: null,
    record: NO_RECORD,
    ovr: STARTING_OVR,
    kind: 'created',
  };
  return {
    ...catalog,
    organizations: [{ id: REGIONAL_ORG, name: REGIONAL_NAME, isFictional: true }, ...catalog.organizations],
    divisions: [...divisions, ...catalog.divisions],
    fighters,
  };
}
