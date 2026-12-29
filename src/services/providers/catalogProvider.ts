import { CATALOG_SCHEMA, catalogProblems, type Catalog } from '../../domain/world/catalog';

/** Troque a implementação para usar outra fonte de dados; o jogo só conhece esta interface. */
export interface CatalogProvider {
  load: () => Promise<Catalog>;
}

export function parseCatalog(data: unknown): Catalog {
  const catalog = data as Catalog;
  if (typeof data !== 'object' || data === null || catalog.schemaVersion !== CATALOG_SCHEMA) {
    throw new Error('Formato de catálogo desconhecido');
  }
  const problems = catalogProblems(catalog);
  if (problems.length > 0) throw new Error(`Catálogo inconsistente: ${problems[0]}`);
  return catalog;
}

export function createStaticProvider(url: string): CatalogProvider {
  let pending: Promise<Catalog> | null = null;
  const request = async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Catálogo indisponível (${response.status})`);
    return parseCatalog(await response.json());
  };
  return {
    load: () => {
      // Guarda só o sucesso: depois de uma falha, a próxima chamada tenta de novo.
      pending ??= request().catch((error: unknown) => {
        pending = null;
        throw error;
      });
      return pending;
    },
  };
}

export const catalogProvider = createStaticProvider(`${import.meta.env.BASE_URL}data/catalog.json`);
