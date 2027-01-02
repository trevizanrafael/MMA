import { signOffer } from '../contracts/offers.ts';
import type { FightChoice } from '../fight/choice.ts';
import type { Catalog } from '../world/catalog.ts';
import type { Career } from './career.ts';
import { advanceToFight, resolveFight } from './engine.ts';

/** Catálogo inventado e pequeno, só para testes. */
export function testCatalog(size = 20): Catalog {
  const ids = Array.from({ length: size }, (_, index) => `org-${index}`);
  return {
    schemaVersion: 1,
    datasetVersion: 'teste-1',
    fetchedAt: '2027-01-01',
    sources: [],
    organizations: [{ id: 'org', name: 'Organização' }],
    divisions: [
      {
        id: 'leve',
        orgId: 'org',
        name: 'Peso-leve',
        limitKg: 70,
        championId: ids[0] ?? null,
        ranked: ids.slice(1, 6),
        roster: ids,
      },
    ],
    fighters: Object.fromEntries(
      ids.map((id, index) => [
        id,
        {
          id,
          name: `Atleta ${index}`,
          nickname: null,
          country: null,
          age: null,
          heightCm: null,
          record: { wins: 10, losses: 2, draws: 0, noContests: 1 },
          ovr: 90 - index,
        },
      ]),
    ),
  };
}

/** Vai até a próxima luta, decide e, se o contrato acabar, renova ou, se a liga não quiser, assina com a melhor que chamou. */
export function playNext(career: Career, choice: FightChoice): Career {
  const ready = advanceToFight(career);
  const after = resolveFight(ready, ready.nextFight?.id ?? '', choice);
  if (after.nextFight) return after;
  const offer = after.offers.find(({ orgId }) => orgId === after.orgId) ?? after.offers[0];
  return signOffer(after, offer?.orgId ?? '');
}
