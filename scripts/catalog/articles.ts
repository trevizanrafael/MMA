import { parse } from 'node-html-parser';
import type { Catalog } from '../../src/domain/world/catalog.ts';
import type { PageKey } from './pages.ts';
import { articleOf } from './tables.ts';

/** Nome do atleta na tabela -> título do artigo dele. Só vale link explícito, nunca semelhança de nome. */
function articleLinks(pages: string[]): Map<string, string> {
  const links = new Map<string, string>();
  for (const html of pages) {
    for (const link of parse(html).querySelectorAll('table a[href]')) {
      const title = articleOf(link);
      const name = link.textContent.trim();
      if (title && name && !links.has(name)) links.set(name, title);
    }
  }
  return links;
}

/** Id do atleta -> título do artigo dele. Só valem os links da organização dele: há homônimos em ligas diferentes. */
export function articleTitles(catalog: Catalog, pages: Record<PageKey, string>): Map<string, string> {
  const byOrg = new Map([
    ['ufc', articleLinks([pages.ranking, pages.ufc])],
    ['pfl', articleLinks([pages.pfl])],
    ['one', articleLinks([pages.one])],
    ['ksw', articleLinks([pages.ksw, pages.kswRanking])],
  ]);
  return new Map(
    Object.values(catalog.fighters).flatMap(({ id, name }) => {
      const title = byOrg.get(id.split('-')[0] ?? '')?.get(name);
      return title ? [[id, title] as const] : [];
    }),
  );
}
