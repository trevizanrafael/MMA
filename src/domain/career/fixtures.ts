import type { Catalog } from '../world/catalog.ts';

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
