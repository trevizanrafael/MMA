import { describe, expect, it } from 'vitest';
import { testCatalog } from '../../domain/career/fixtures';
import { divisionEntries, searchFighters } from './listFighters';

describe('lista de lutadores', () => {
  it('põe campeão, ranqueados e o resto, sem inventar posição', () => {
    const catalog = testCatalog(8);
    const [division] = catalog.divisions;
    if (!division) throw new Error('fixture sem divisão');
    expect(divisionEntries(catalog, division).map(({ position }) => position)).toEqual([0, 1, 2, 3, 4, 5, null, null]);
  });

  it('busca ignorando acentos e a ordem das palavras', () => {
    const catalog = testCatalog(5);
    const fighter = catalog.fighters['org-3'];
    if (!fighter) throw new Error('fixture sem atleta');
    fighter.name = 'Jiří Procházka';
    expect(searchFighters(catalog, 'prochazka jiri').map((entry) => entry.fighter.id)).toEqual(['org-3']);
  });
});
