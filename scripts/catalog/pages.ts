import { readFileSync, writeFileSync } from 'node:fs';

export const PAGES = {
  ranking: 'UFC_rankings',
  ufc: 'List_of_current_UFC_fighters',
  pfl: 'List_of_current_PFL_fighters',
  one: 'List_of_current_ONE_fighters',
  ksw: 'List_of_current_KSW_fighters',
  kswRanking: 'Konfrontacja_Sztuk_Walki',
} as const;
export type PageKey = keyof typeof PAGES;

const DELAY_MS = 2000;
const urlOf = (key: PageKey) => `https://en.wikipedia.org/wiki/${PAGES[key]}`;

/**
 * Baixa as páginas públicas uma por vez, com intervalo. Qualquer recusa
 * (inclusive limite de acesso) interrompe tudo: não há tentativa de contornar.
 */
export async function downloadPages(saveTo: string | null): Promise<Record<PageKey, string>> {
  const result = {} as Record<PageKey, string>;
  for (const key of Object.keys(PAGES) as PageKey[]) {
    const response = await fetch(urlOf(key), { headers: { 'User-Agent': 'mma-catalog-builder/1.0' } });
    if (!response.ok) throw new Error(`${urlOf(key)} respondeu ${response.status}`);
    result[key] = await response.text();
    if (saveTo) writeFileSync(`${saveTo}/${key}.html`, result[key]);
    await new Promise((done) => setTimeout(done, DELAY_MS));
  }
  return result;
}

export function readPages(folder: string): Record<PageKey, string> {
  const read = (key: PageKey) => readFileSync(`${folder}/${key}.html`, 'utf8');
  return {
    ranking: read('ranking'),
    ufc: read('ufc'),
    pfl: read('pfl'),
    one: read('one'),
    ksw: read('ksw'),
    kswRanking: read('kswRanking'),
  };
}

export function sourceOf(key: PageKey, html: string) {
  const revision = /"wgRevisionId":(\d+)/.exec(html)?.[1];
  if (!revision) throw new Error(`Página sem número de revisão: ${key}`);
  return {
    title: `Wikipedia: ${PAGES[key].replaceAll('_', ' ')}`,
    url: `https://en.wikipedia.org/w/index.php?title=${PAGES[key]}&oldid=${revision}`,
    revision,
    license: 'CC BY-SA 4.0',
  };
}
