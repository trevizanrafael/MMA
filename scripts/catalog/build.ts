import { mkdirSync, writeFileSync } from 'node:fs';
import { catalogProblems, CATALOG_SCHEMA, type Catalog } from '../../src/domain/world/catalog.ts';
import type { GameDate } from '../../src/domain/calendar/gameDate.ts';
import { buildOrganization } from './organization.ts';
import { downloadPages, readPages, sourceOf, type PageKey } from './pages.ts';
import { readOneChampions, readPflRankings, readUfcRankings } from './rankings.ts';
import { readTables } from './tables.ts';

// Uso: npm run catalog                  baixa as páginas e gera o catálogo
//      npm run catalog -- --from pasta  gera a partir de páginas já baixadas
const OUTPUT = new URL('../../public/data/catalog.json', import.meta.url);
const fromIndex = process.argv.indexOf('--from');
const folder = fromIndex > 0 ? process.argv[fromIndex + 1] : undefined;

const pages = folder ? readPages(folder) : await downloadPages(null);
const pflTables = readTables(pages.pfl);
const oneTables = readTables(pages.one);

const results = [
  buildOrganization({
    id: 'ufc',
    rosterSection: 'Debuted fighters',
    ovrOffset: 0,
    tables: readTables(pages.ufc),
    rankings: readUfcRankings(pages.ranking),
  }),
  buildOrganization({
    id: 'pfl',
    rosterSection: 'PFL Main Roster',
    ovrOffset: 6,
    tables: pflTables,
    rankings: readPflRankings(pflTables),
  }),
  buildOrganization({
    id: 'one',
    rosterSection: 'Mixed martial arts',
    ovrOffset: 6,
    tables: oneTables,
    rankings: new Map(),
    champions: readOneChampions(oneTables),
  }),
];

const sources = (Object.keys(pages) as PageKey[]).map((key) => sourceOf(key, pages[key]));
const catalog: Catalog = {
  schemaVersion: CATALOG_SCHEMA,
  datasetVersion: `wikipedia-${Math.max(...sources.map(({ revision }) => Number(revision)))}`,
  fetchedAt: new Date().toISOString().slice(0, 10) as GameDate,
  sources,
  organizations: [
    { id: 'ufc', name: 'UFC' },
    { id: 'pfl', name: 'PFL' },
    { id: 'one', name: 'ONE Championship' },
  ],
  divisions: results.flatMap(({ divisions }) => divisions),
  fighters: Object.fromEntries(results.flatMap(({ fighters }) => fighters).map((fighter) => [fighter.id, fighter])),
};

for (const warning of results.flatMap(({ warnings }) => warnings)) console.warn(`aviso: ${warning}`);
const problems = catalogProblems(catalog);
const ufcDivisions = catalog.divisions.filter(({ orgId }) => orgId === 'ufc');
if (ufcDivisions.length < 8 || ufcDivisions.some(({ ranked }) => ranked.length < 10)) {
  problems.push('ranking do UFC incompleto: o formato da página pode ter mudado');
}
if (problems.length > 0) {
  // O último catálogo válido continua no lugar.
  console.error(`Catálogo recusado:\n${problems.join('\n')}`);
  process.exit(1);
}
mkdirSync(new URL('.', OUTPUT), { recursive: true });
writeFileSync(OUTPUT, `${JSON.stringify(catalog)}\n`);
console.log(`${Object.keys(catalog.fighters).length} atletas, ${catalog.divisions.length} divisões.`);
