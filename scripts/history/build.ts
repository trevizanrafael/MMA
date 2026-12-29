import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Catalog } from '../../src/domain/world/catalog.ts';
import type { RealHistory } from '../../src/domain/world/history.ts';
import { readHistory } from './readHistory.ts';

// Uso: node scripts/history/build.ts <pasta dos artigos>
const [folder] = process.argv.slice(2);
if (!folder) throw new Error('Informe a pasta dos artigos');

const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
const titles = Object.entries(JSON.parse(readFileSync(`${folder}/titles.json`, 'utf8')) as Record<string, string>);
const ids = new Map(titles.map(([id, title]) => [title, id]));

const history: Record<string, RealHistory[string]> = {};
for (const [id] of titles) {
  const path = `${folder}/${id}.html`;
  const fighter = catalog.fighters[id];
  if (!fighter || !existsSync(path)) continue;
  const fights = readHistory(readFileSync(path, 'utf8'), (title) => ids.get(title));
  const { wins, losses, draws, noContests } = fighter.record;
  const total = wins + losses + draws + noContests;
  // Diferença grande indica artigo errado ou tabela que mudou de formato.
  if (Math.abs(fights.length - total) > 2) console.warn(`aviso: ${id} tem ${fights.length} lutas no artigo e ${total} no cartel`);
  if (fights.length > 0) history[id] = fights;
}
if (Object.keys(history).length < titles.length / 2) throw new Error('Poucos históricos lidos: o formato pode ter mudado');
writeFileSync('public/data/history.json', `${JSON.stringify(history)}\n`);
console.log(`${Object.keys(history).length} atletas com histórico`);
