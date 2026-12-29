import { describe, expect, it } from 'vitest';
import { createCareer } from '../../domain/career/createCareer';
import { advanceToFight, resolveFight } from '../../domain/career/engine';
import { testCatalog } from '../../domain/career/fixtures';
import { parseCareer } from './careerFormat';

function sample() {
  const catalog = testCatalog();
  const [division] = catalog.divisions;
  if (!division) throw new Error('fixture sem divisão');
  const ready = advanceToFight(
    createCareer({ catalog, division, athleteId: 'org-3', saveId: 's', seed: 1, updatedAt: '' }),
  );
  return resolveFight(ready, ready.nextFight.id, { origin: 'simulated' });
}

describe('parseCareer', () => {
  it('devolve a mesma carreira depois de ir e voltar de JSON', () => {
    const career = sample();
    expect(parseCareer(JSON.parse(JSON.stringify(career)))).toEqual({ ok: true, career });
  });

  it('recusa lixo, campos quebrados e referências perdidas', () => {
    const career = sample();
    const broken = [
      null,
      [],
      {},
      { ...career, gameDate: '2027-99-99' },
      { ...career, athleteId: 'ninguem' },
      { ...career, athleteId: 'constructor' },
      { ...career, ladder: { ...career.ladder, order: career.ladder.order.slice(1) } },
      { ...career, nextFight: { ...career.nextFight, opponentId: 'org-3' } },
      { ...career, history: [{ outcome: 'win' }] },
    ];
    for (const data of broken) expect(parseCareer(data)).toEqual({ ok: false, reason: 'invalid' });
  });

  it('avisa quando o save é de uma versão mais nova', () => {
    expect(parseCareer({ ...sample(), schemaVersion: 2 })).toEqual({ ok: false, reason: 'newer' });
  });
});
