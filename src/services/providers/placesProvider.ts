export interface Country {
  code: string;
  name: string;
}
export interface Region {
  /** Vazio quando as cidades não têm subdivisão conhecida. */
  name: string;
  cities: string[];
}

const cache = new Map<string, Promise<unknown>>();

function load<T>(file: string): Promise<T> {
  let pending = cache.get(file);
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}data/places/${file}.json`).then((response) => {
      if (!response.ok) throw new Error(`Lugares indisponíveis (${response.status})`);
      return response.json();
    });
    // Guarda só o sucesso: depois de uma falha, a próxima chamada tenta de novo.
    pending.catch(() => cache.delete(file));
    cache.set(file, pending);
  }
  return pending as Promise<T>;
}

export const loadCountries = () => load<Country[]>('countries');
export const loadRegions = (countryCode: string) => load<Region[]>(countryCode);
