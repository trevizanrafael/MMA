import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { Catalog } from '../../src/domain/world/catalog.ts';
import { articleTitles } from '../catalog/articles.ts';
import { readPages } from '../catalog/pages.ts';

// Uso: node scripts/history/fetch.ts <pasta das páginas do catálogo> <pasta dos artigos>
// Baixa o artigo de cada atleta, um por vez. Pode ser interrompido e retomado.
const [pagesFolder, articlesFolder] = process.argv.slice(2);
if (!pagesFolder || !articlesFolder) throw new Error('Informe a pasta das páginas e a pasta dos artigos');

const DELAY_MS = 5000;
/** Folga somada à espera que o site pede. */
const EXTRA_WAIT_SECONDS = 30;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Num limite de acesso, espera o tempo pedido uma vez; na segunda recusa, para. */
async function get(url: string, isRetry = false): Promise<Response> {
  await wait(DELAY_MS);
  const response = await fetch(url, { headers: { 'User-Agent': 'mma-catalog-builder/1.0' } });
  if (response.status === 429 && !isRetry) {
    const seconds = (Number(response.headers.get('retry-after')) || 60) + EXTRA_WAIT_SECONDS;
    console.log(`limite de acesso: aguardando ${seconds} s`);
    await wait(seconds * 1000);
    return get(url, true);
  }
  if (!response.ok && response.status !== 404) throw new Error(`${url} respondeu ${response.status}`);
  return response;
}

mkdirSync(articlesFolder, { recursive: true });
const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
const titles = articleTitles(catalog, Object.values(readPages(pagesFolder)));
writeFileSync(`${articlesFolder}/titles.json`, JSON.stringify(Object.fromEntries(titles)));
console.log(`${titles.size} atletas com artigo`);
for (const [id, title] of titles) {
  const path = `${articlesFolder}/${id}.html`;
  if (existsSync(path)) continue;
  const response = await get(`https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`);
  if (response.ok) writeFileSync(path, await response.text());
  else console.warn(`artigo ausente: ${id} (${title})`);
}
console.log('artigos prontos');
