import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getFighter, ownDivision, totalRecord } from '../../domain/career/career';
import { createCareer } from '../../domain/career/createCareer';
import { advanceToFight, resolveFight } from '../../domain/career/engine';
import { testCatalog } from '../../domain/career/fixtures';
import type { Catalog } from '../../domain/world/catalog';
import { parseCareer } from './careerFormat';
import { migrateV1 } from './migrateV1';
import { migrateV2 } from './migrateV2';
import { migrateV3 } from './migrateV3';

function sample() {
  const catalog = testCatalog();
  const [division] = catalog.divisions;
  if (!division) throw new Error('fixture sem divisão');
  const ready = advanceToFight(
    createCareer({ catalog, division, athleteId: 'org-3', saveId: 's', seed: 1, updatedAt: '' }),
  );
  return resolveFight(ready, ready.nextFight?.id ?? '', { origin: 'simulated' });
}

describe('parseCareer', () => {
  it('devolve a mesma carreira depois de ir e voltar de JSON', () => {
    const career = sample();
    expect(parseCareer(JSON.parse(JSON.stringify(career)))).toEqual({ ok: true, career });
  });

  it('aceita o catálogo publicado, em que alguns atletas estão em duas divisões', () => {
    const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
    for (const division of catalog.divisions) {
      const athleteId = division.roster.at(-1) ?? '';
      const career = createCareer({ catalog, division, athleteId, saveId: 's', seed: 1, updatedAt: '' });
      expect(parseCareer(career).ok).toBe(true);
    }
  });

  it('recusa lixo, campos quebrados e referências perdidas', () => {
    const career = sample();
    const [division] = career.divisions;
    const broken = [
      null,
      [],
      {},
      { ...career, gameDate: '2027-99-99' },
      { ...career, athleteId: 'ninguem' },
      { ...career, athleteId: 'constructor' },
      { ...career, divisions: [{ ...division, ladder: { championId: null, order: ['org-3'] } }] },
      { ...career, nextFight: { ...career.nextFight, opponentId: 'org-3' } },
      { ...career, events: [] },
      { ...career, history: [{ outcome: 'win' }] },
    ];
    for (const data of broken) expect(parseCareer(data)).toEqual({ ok: false, reason: 'invalid' });
  });

  it('avisa quando o save é de uma versão mais nova', () => {
    expect(parseCareer({ ...sample(), schemaVersion: 6 })).toEqual({ ok: false, reason: 'newer' });
  });
});

describe('migrateV1', () => {
  // Arquivo gerado pelo código da v0.2, com duas vitórias jogadas.
  const read = () => JSON.parse(readFileSync('src/services/storage/fixtures/career-v1.json', 'utf8'));

  it('mantém cartel, ranking, data e histórico, e a carreira continua jogável', () => {
    const old = read();
    const parsed = migrateV1(old, testCatalog(10));
    if (!parsed.ok) throw new Error(parsed.reason);
    const { career } = parsed;
    expect(career.gameDate).toBe(old.gameDate);
    expect(career.revision).toBe(old.revision);
    expect(career.history).toHaveLength(2);
    expect(totalRecord(getFighter(career, 'org-3'))).toEqual({ wins: 12, losses: 2, draws: 0, noContests: 1 });
    // O catálogo atual tem dois atletas a mais, que entram no fim da fila.
    expect(ownDivision(career).ladder).toEqual({
      championId: old.ladder.championId,
      order: [...old.ladder.order, 'org-8', 'org-9'],
    });
    const ready = advanceToFight(career);
    expect(parseCareer(resolveFight(ready, ready.nextFight?.id ?? '', { origin: 'simulated' })).ok).toBe(true);
  });

  it('recusa save antigo danificado', () => {
    const old = read();
    expect(migrateV1({ ...old, history: 1 }, testCatalog(8))).toEqual({ ok: false, reason: 'invalid' });
    expect(migrateV1({ ...old, athleteId: 'x' }, testCatalog(8))).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('migrateV2', () => {
  // Arquivo gerado pelo código da v0.2.1, com duas vitórias jogadas.
  const read = () => JSON.parse(readFileSync('src/services/storage/fixtures/career-v2.json', 'utf8'));

  it('mantém tudo e a carreira continua jogável', () => {
    const old = read();
    const parsed = migrateV2(old, testCatalog(8));
    if (!parsed.ok) throw new Error(parsed.reason);
    const { career } = parsed;
    expect(career.nextFight).toEqual({ ...old.nextFight, isBmf: false });
    expect(career.divisions).toEqual(old.divisions);
    expect(career.history).toHaveLength(2);
    const ready = advanceToFight(career);
    expect(parseCareer(resolveFight(ready, ready.nextFight?.id ?? '', { origin: 'simulated' })).ok).toBe(true);
  });

  it('tira do card futuro os cinturões acima do limite, sem mexer na luta do jogador', () => {
    const old = read();
    const event = old.events.find(({ date }: { date: string }) => date === old.nextFight.date);
    const [own] = event.bouts.filter(({ redId }: { redId: string }) => redId === 'org-3');
    const others = ['org-5', 'org-6', 'org-7'].map((redId) => ({ ...own, redId, isTitleFight: true }));
    event.bouts = [...others, { ...own, isTitleFight: true }];
    const parsed = migrateV2(old, testCatalog(8));
    if (!parsed.ok) throw new Error(parsed.reason);
    const bouts = parsed.career.events.find(({ id }) => id === event.id)?.bouts ?? [];
    expect(bouts).toHaveLength(3);
    expect(bouts.some(({ redId }) => redId === 'org-3')).toBe(true);
  });

  it('recusa save danificado', () => {
    expect(migrateV2({ ...read(), events: 1 }, testCatalog(8))).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('migrateV3', () => {
  // Arquivo gerado pelo código da v0.2.4, com duas vitórias jogadas.
  const read = () => JSON.parse(readFileSync('src/services/storage/fixtures/career-v3.json', 'utf8'));

  it('mantém tudo e a carreira continua jogável', () => {
    const old = read();
    const parsed = migrateV3(old, testCatalog(8));
    if (!parsed.ok) throw new Error(parsed.reason);
    const { career } = parsed;
    expect(career).toMatchObject({ ...old, schemaVersion: 5, created: null });
    const ready = advanceToFight(career);
    expect(parseCareer(resolveFight(ready, ready.nextFight?.id ?? '', { origin: 'simulated' })).ok).toBe(true);
  });

  it('recusa save danificado', () => {
    expect(migrateV3({ ...read(), history: 1 }, testCatalog(8))).toEqual({ ok: false, reason: 'invalid' });
  });
});
