import { parse } from 'node-html-parser';
import type { Catalog } from '../../src/domain/world/catalog.ts';

const USER_AGENT = 'mma-catalog-builder/1.0';

/** Nome do atleta na tabela -> título do artigo dele. Só vale link explícito, nunca semelhança de nome. */
function articleLinks(pages: string[]): Map<string, string> {
  const links = new Map<string, string>();
  for (const html of pages) {
    for (const link of parse(html).querySelectorAll('table a[href]')) {
      const title = /^(?:https:\/\/en\.wikipedia\.org)?\/wiki\/([^:#?]+)$/.exec(link.getAttribute('href') ?? '')?.[1];
      const name = link.textContent.trim();
      if (title && name && !links.has(name)) links.set(name, decodeURIComponent(title).replaceAll('_', ' '));
    }
  }
  return links;
}

/** Id do atleta -> arquivo de foto cadastrado no Wikidata para o artigo dele. */
export async function matchPhotos(catalog: Catalog, pages: string[]): Promise<Map<string, string>> {
  const links = articleLinks(pages);
  const titles = new Map(
    Object.values(catalog.fighters).flatMap(({ id, name }) => {
      const title = links.get(name);
      return title ? [[id, title] as const] : [];
    }),
  );
  const values = [...new Set(titles.values())].map((title) => `${JSON.stringify(title)}@en`).join(' ');
  const query = `SELECT ?title ?image WHERE { VALUES ?title { ${values} }
    ?article schema:name ?title; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?item.
    ?item wdt:P31 wd:Q5; wdt:P18 ?image. }`;
  const response = await fetch('https://query.wikidata.org/sparql', {
    method: 'POST',
    headers: { Accept: 'application/sparql-results+json', 'User-Agent': USER_AGENT },
    body: new URLSearchParams({ query }),
  });
  if (!response.ok) throw new Error(`Wikidata respondeu ${response.status}`);
  const data = (await response.json()) as {
    results: { bindings: { title: { value: string }; image: { value: string } }[] };
  };
  const images = new Map(
    data.results.bindings.map(({ title, image }) => [
      title.value,
      decodeURIComponent(image.value.split('/').at(-1) ?? ''),
    ]),
  );
  return new Map(
    [...titles].flatMap(([id, title]) => {
      const file = images.get(title);
      return file ? [[id, file] as const] : [];
    }),
  );
}
