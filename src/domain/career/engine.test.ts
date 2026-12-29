import { describe, expect, it } from 'vitest';
import { weekday } from '../calendar/gameDate.ts';
import { scheduleOf } from '../events/schedule.ts';
import { getFighter, ownDivision, totalRecord, type Career } from './career.ts';
import { createCareer } from './createCareer.ts';
import { advanceDay, advanceToFight, isFightDay, resolveFight } from './engine.ts';
import { testCatalog } from './fixtures.ts';
import { winProbability } from './odds.ts';

function start(athleteId = 'org-10', seed = 7): Career {
  const catalog = testCatalog();
  const [division] = catalog.divisions;
  if (!division) throw new Error('fixture sem divisão');
  return createCareer({ catalog, division, athleteId, saveId: 's', seed, updatedAt: '' });
}
const play = (career: Career, outcome: 'win' | 'loss' | 'draw') => {
  const ready = advanceToFight(career);
  return resolveFight(ready, ready.nextFight.id, { origin: 'manual', outcome });
};

describe('probabilidade', () => {
  it('é 50% com OVR igual e simétrica', () => {
    expect(winProbability(80, 80)).toBe(0.5);
    expect(winProbability(75, 70)).toBeCloseTo(0.613, 3);
    expect(winProbability(75, 70) + winProbability(70, 75)).toBeCloseTo(1);
  });
});

describe('calendário', () => {
  it('avança dia a dia e para na luta, sempre no dia da organização', () => {
    const career = start();
    expect(advanceDay(career).gameDate).toBe('2027-01-02');
    const ready = advanceToFight(career);
    expect(isFightDay(ready)).toBe(true);
    expect(weekday(ready.gameDate)).toBe(scheduleOf('org').weekday);
    expect(advanceDay(ready)).toBe(ready);
  });

  it('não aceita resultado antes do dia', () => {
    const career = start();
    expect(resolveFight(career, career.nextFight.id, { origin: 'simulated' })).toBe(career);
  });
});

describe('resultado', () => {
  it('não conta a mesma luta duas vezes', () => {
    const ready = advanceToFight(start());
    const id = ready.nextFight.id;
    const once = resolveFight(ready, id, { origin: 'manual', outcome: 'win' });
    expect(resolveFight(once, id, { origin: 'manual', outcome: 'win' })).toBe(once);
    expect(resolveFight(advanceToFight(once), id, { origin: 'simulated' }).history).toHaveLength(1);
  });

  it('atualiza os dois cartéis e preserva os dados reais', () => {
    const after = play(start(), 'win');
    const opponentId = after.history[0]?.opponentId ?? '';
    const athlete = getFighter(after, 'org-10');
    expect(weekday(after.gameDate)).toBe(1);
    expect(after.rankingDate).toBe(after.gameDate);
    expect(totalRecord(athlete)).toEqual({ wins: 11, losses: 2, draws: 0, noContests: 1 });
    expect(athlete.realRecord.wins).toBe(10);
    expect(getFighter(after, opponentId).gameRecord.losses).toBe(1);
  });

  it('simula igual com a mesma semente', () => {
    const run = () => {
      let career = start('org-10', 99);
      for (let fight = 0; fight < 12; fight += 1) {
        career = advanceToFight(career);
        career = resolveFight(career, career.nextFight.id, { origin: 'simulated' });
      }
      return career;
    };
    expect(run()).toEqual(run());
    expect(new Set(run().history.map(({ outcome }) => outcome)).size).toBe(2);
  });

  it('segue a probabilidade mostrada', () => {
    let wins = 0;
    const total = 1000;
    let expected = 0;
    for (let seed = 0; seed < total; seed += 1) {
      const ready = advanceToFight(start('org-10', seed));
      const [result] = resolveFight(ready, ready.nextFight.id, { origin: 'simulated' }).history;
      expected += result?.winProbability ?? 0;
      if (result?.outcome === 'win') wins += 1;
    }
    expect(Math.abs(wins - expected) / total).toBeLessThan(0.05);
  });
});

describe('trajetória', () => {
  it('chega ao cinturão vencendo e defende contra o top 5', () => {
    let career = start('org-19');
    let fights = 0;
    while (ownDivision(career).ladder.championId !== 'org-19' && fights < 40) {
      career = play(career, 'win');
      fights += 1;
    }
    expect(ownDivision(career).ladder.championId).toBe('org-19');
    expect(career.history.at(-1)).toMatchObject({ isTitleFight: true, rounds: 5, positionAfter: 0 });
    expect(career.nextFight.isTitleFight).toBe(true);
  });

  it('nunca perde nem duplica atletas, em qualquer sequência', () => {
    const outcomes = ['win', 'loss', 'win', 'win', 'draw'] as const;
    for (const athleteId of ['org-0', 'org-1', 'org-19']) {
      let career = start(athleteId);
      for (let fight = 0; fight < 40; fight += 1) {
        career = play(career, outcomes[(fight * 7 + 3) % 5] ?? 'win');
        const everyone = [ownDivision(career).ladder.championId, ...ownDivision(career).ladder.order];
        expect(new Set(everyone).size).toBe(20);
        expect(everyone).toHaveLength(20);
        expect(career.nextFight.opponentId).not.toBe(athleteId);
      }
    }
  });
});
