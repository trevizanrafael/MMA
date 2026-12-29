import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Catalog } from '../../src/domain/world/catalog.ts';
import { readPages } from '../catalog/pages.ts';
import { filePageUrl, readFilePage, type FileInfo } from './filePage.ts';
import { matchPhotos } from './match.ts';

// Uso: node scripts/photos/fetch.ts <pasta das páginas do catálogo> <pasta de trabalho>
// Pode ser interrompido e retomado: o que já foi baixado não é pedido de novo.
const [pagesFolder, workFolder] = process.argv.slice(2);
if (!pagesFolder || !workFolder) throw new Error('Informe a pasta das páginas e a pasta de trabalho');

const DELAY_MS = 3000;
/** Folga somada à espera que o site pede. */
const EXTRA_WAIT_SECONDS = 30;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Um pedido por vez. Num limite de acesso, espera o tempo pedido uma vez; na segunda recusa, para. */
async function get(url: string, isRetry = false): Promise<Response> {
  await wait(DELAY_MS);
  const response = await fetch(url, { headers: { 'User-Agent': 'mma-catalog-builder/1.0' } });
  if (response.status === 429 && !isRetry) {
    const seconds = (Number(response.headers.get('retry-after')) || 60) + EXTRA_WAIT_SECONDS;
    console.log(`limite de acesso em ${new URL(url).host}: aguardando ${seconds} s`);
    await wait(seconds * 1000);
    return get(url, true);
  }
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
  return response;
}

const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
const matches = await matchPhotos(catalog, Object.values(readPages(pagesFolder)));
const infoPath = `${workFolder}/info.json`;
const infos: Record<string, (FileInfo & { file: string }) | null> = existsSync(infoPath)
  ? JSON.parse(readFileSync(infoPath, 'utf8'))
  : {};
console.log(`${matches.size} atletas com foto cadastrada`);

for (const [id, file] of matches) {
  if (id in infos) continue;
  const info = readFilePage(await (await get(filePageUrl(file))).text(), file);
  if (!info) console.warn(`sem licença reconhecida: ${id} (${file})`);
  infos[id] = info && { ...info, file };
  writeFileSync(infoPath, JSON.stringify(infos, null, 1));
}
console.log('licenças conferidas');

// Arquivos pequenos só existem como original, num servidor com limite mais apertado: ficam por último.
const isOriginal = (info: FileInfo | null) => Number(info?.imageUrl.includes('//upload.') ?? false);
const queue = Object.entries(infos).sort(([, a], [, b]) => isOriginal(a) - isOriginal(b));
for (const [id, info] of queue) {
  const path = `${workFolder}/${id}.original`;
  if (!info || existsSync(path)) continue;
  // Miniatura em vez do original: é o que o Commons recomenda e pesa muito menos.
  writeFileSync(path, Buffer.from(await (await get(info.imageUrl)).arrayBuffer()));
}
console.log(`${Object.values(infos).filter(Boolean).length} fotos prontas para recorte`);
