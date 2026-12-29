import { initialLadder } from '../../domain/career/createCareer';
import type { Catalog, Division, Fighter } from '../../domain/world/catalog';

export interface RosterEntry {
  fighter: Fighter;
  division: Division;
  /** null quando a posição real não existe e a ordem é só estimativa. */
  position: number | null;
}

const MAX_MATCHES = 30;
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function divisionEntries(catalog: Catalog, division: Division): RosterEntry[] {
  const { championId, order } = initialLadder(division, catalog.fighters);
  return [...(championId ? [championId] : []), ...order].flatMap((id) => {
    const fighter = catalog.fighters[id];
    if (!fighter) return [];
    const index = division.ranked.indexOf(id);
    return [{ fighter, division, position: id === championId ? 0 : index < 0 ? null : index + 1 }];
  });
}

/** Busca sem diferenciar acentos nem maiúsculas, por nome ou apelido. */
export function searchFighters(catalog: Catalog, query: string): RosterEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return catalog.divisions
    .flatMap((division) => divisionEntries(catalog, division))
    .filter(({ fighter }) => {
      const text = normalize(`${fighter.name} ${fighter.nickname ?? ''}`);
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => b.fighter.ovr - a.fighter.ovr)
    .slice(0, MAX_MATCHES);
}
