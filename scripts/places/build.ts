import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Uso: node scripts/places/build.ts <pasta do pacote npm cities.json>
// Fonte: GeoNames (CC BY 4.0), pelo pacote cities.json. Gera um arquivo por país, baixado sob demanda.

interface City {
  name: string;
  country: string;
  admin1: string;
}

const source = process.argv[2];
if (!source) throw new Error('Informe a pasta do pacote cities.json');
const read = <T>(file: string) => JSON.parse(readFileSync(join(source, file), 'utf8')) as T;

const OUTPUT = 'public/data/places';
const REGION_NAMES: Record<string, string> = { 'BR.07': 'Distrito Federal' };
const byName = new Intl.Collator('pt-BR').compare;
const countryNames = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
const regionNames = new Map(read<{ code: string; name: string }[]>('admin1.json').map(({ code, name }) => [code, name]));

const countries = new Map<string, Map<string, Set<string>>>();
for (const { name, country, admin1 } of read<City[]>('cities.json')) {
  const code = `${country}.${admin1}`;
  // Cidade sem subdivisão conhecida fica num grupo sem nome.
  const region = REGION_NAMES[code] ?? regionNames.get(code) ?? '';
  const regions = countries.get(country) ?? new Map<string, Set<string>>();
  countries.set(country, regions.set(region, (regions.get(region) ?? new Set()).add(name)));
}

rmSync(OUTPUT, { recursive: true, force: true });
mkdirSync(OUTPUT, { recursive: true });
for (const [code, regions] of countries) {
  const list = [...regions].map(([name, cities]) => ({ name, cities: [...cities].sort(byName) }));
  writeFileSync(join(OUTPUT, `${code}.json`), JSON.stringify(list.sort((a, b) => byName(a.name, b.name))));
}
const list = [...countries.keys()].map((code) => ({ code, name: countryNames.of(code) ?? code }));
writeFileSync(join(OUTPUT, 'countries.json'), JSON.stringify(list.sort((a, b) => byName(a.name, b.name))));
console.log(`${list.length} países`);
