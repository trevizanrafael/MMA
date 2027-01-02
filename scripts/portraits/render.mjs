// Retratos do modelo 3D para os atletas sem foto de licença livre.
// Uso: npm run dev -- --port 4390, e depois
//   node scripts/portraits/render.mjs http://localhost:4390/MMA/ <pasta para os PNG> [ids]
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [base, folder, ...chosen] = process.argv.slice(2);
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const [athletes, photos, catalog] = await Promise.all(
  ['public/models/athletes.json', 'public/data/photos.json', 'public/data/catalog.json'].map(json),
);
const missing = Object.keys(athletes).filter((id) => !photos[id]);
const ids = chosen.length ? chosen : missing;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.goto(new URL('scripts/portraits/studio.html', base).href);
await page.waitForFunction(() => document.title === 'pronto');
for (const id of ids) {
  const division = catalog.divisions.find(({ orgId, championId, ranked }) => id.startsWith(`${orgId}-`) && (championId === id || ranked.includes(id)));
  const fighter = { id, heightCm: catalog.fighters[id].heightCm, divisionId: division.id, limitKg: division.limitKg, tone: null };
  const image = await page.evaluate(([who, athlete]) => window.portraitOf(who, athlete), [fighter, athletes[id]]);
  await writeFile(join(folder, `${id}.png`), Buffer.from(image.split(',')[1], 'base64'));
}
await browser.close();
if (!chosen.length) await writeFile('public/data/portraits.json', `${JSON.stringify(missing)}\n`);
console.log(`${ids.length} retratos`);
