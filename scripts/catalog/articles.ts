import { parse } from 'node-html-parser';
import type { Catalog } from '../../src/domain/world/catalog.ts';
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

/** Id do atleta -> título do artigo dele. */
export function articleTitles(catalog: Catalog, pages: string[]): Map<string, string> {
  const links = articleLinks(pages);
  return new Map(
    Object.values(catalog.fighters).flatMap(({ id, name }) => {
      const title = links.get(name);
      return title ? [[id, title] as const] : [];
    }),
  );
}
