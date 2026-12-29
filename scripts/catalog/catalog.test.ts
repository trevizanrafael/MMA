import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estimateOvr } from '../../src/domain/fighter/estimateOvr.ts';
import { catalogProblems, type Catalog } from '../../src/domain/world/catalog.ts';
import { countryName, divisionLabel } from './labels.ts';
import { cleanName, parseRecord, slug } from './tables.ts';

describe('leitura das tabelas', () => {
  it('entende os formatos de cartel', () => {
    expect(parseRecord('37–12 (1 NC)')).toEqual({ wins: 37, losses: 12, draws: 0, noContests: 1 });
    expect(parseRecord('25–3–1')).toEqual({ wins: 25, losses: 3, draws: 1, noContests: 0 });
    expect(parseRecord('N/A')).toBeNull();
  });

  it('limpa nomes e gera ids estáveis', () => {
    expect(cleanName('Amanda Nunes * (C)')).toBe('Amanda Nunes');
    expect(slug('Jiří Procházka')).toBe('jiri-prochazka');
  });

  it('traduz divisões e países', () => {
    expect(divisionLabel("Women's flyweights (125 lb, 56 kg)")).toEqual({
      id: 'womens-flyweight',
      name: 'Peso-mosca feminino',
    });
    expect(divisionLabel('Rankings')).toBeNull();
    expect(countryName('the_United_States')).toBe('Estados Unidos');
    expect(countryName('England')).toBe('Inglaterra');
  });
});

describe('estimateOvr', () => {
  const record = { wins: 30, losses: 1, draws: 0, noContests: 0 };
  it('ranqueado do UFC vale mais que qualquer um fora do ranking', () => {
    expect(estimateOvr(record, { position: 0, orgOffset: 0 })).toBe(92);
    expect(estimateOvr(record, { position: 15, orgOffset: 0 })).toBeGreaterThan(
      estimateOvr(record, { position: null, orgOffset: 0 }),
    );
  });
});

describe('catálogo publicado', () => {
  const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
  it('está íntegro e com crédito das fontes', () => {
    expect(catalogProblems(catalog)).toEqual([]);
    expect(catalog.sources.every(({ url, license }) => url && license)).toBe(true);
  });
});
