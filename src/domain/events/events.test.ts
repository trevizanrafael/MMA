import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addDays, weekday } from '../calendar/gameDate.ts';
import { totalRecord, type Career } from '../career/career.ts';
import { createCareer } from '../career/createCareer.ts';
import { advanceDay, advanceToFight, isFightDay, resolveFight } from '../career/engine.ts';
import type { Catalog } from '../world/catalog.ts';
import { hasBelt, MAX_BELTS, splitCard, type FightEvent } from './event.ts';
import { scheduleOf } from './schedule.ts';

const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
const idsOf = (events: FightEvent[]) => events.flatMap(({ bouts }) => bouts.flatMap((b) => [b.redId, b.blueId]));
const hasRepeats = (ids: string[]) => new Set(ids).size !== ids.length;

function start(seed = 7): Career {
  const division = catalog.divisions.find(({ orgId, id }) => orgId === 'ufc' && id === 'lightweight');
  if (!division) throw new Error('catálogo sem peso-leve');
  return createCareer({ catalog, division, athleteId: 'ufc-charles-oliveira', saveId: 's', seed, updatedAt: '' });
}

// Menos de um ano: depois disso os eventos antigos são descartados do save.
const WEEKS = 40;

function playSeason(seed?: number) {
  let career = start(seed);
  const end = addDays(career.gameDate, WEEKS * 7);
  while (career.gameDate < end) {
    career = advanceToFight(career);
    career = resolveFight(career, career.nextFight.id, { origin: 'simulated' });
  }
  return career;
}

describe('mundo com eventos', () => {
  const after = playSeason();
  const seasons = [1, 2, 3, 4].map(playSeason);
  const done = after.events.filter(({ isDone }) => isDone);

  it('cada organização faz evento sempre no seu dia, com card completo', () => {
    for (const { id } of after.organizations) {
      const events = done.filter(({ orgId }) => orgId === id);
      const { weekday: day, everyWeeks, cards } = scheduleOf(id);
      expect(events.length).toBeGreaterThanOrEqual(Math.floor(WEEKS / everyWeeks) - 1);
      for (const { date, tier, bouts } of events) {
        expect(weekday(date)).toBe(day);
        expect(bouts.length).toBeGreaterThanOrEqual(cards[tier].bouts);
      }
    }
  });

  it('todo resultado de evento está no cartel, dos dois lados', () => {
    const fought = idsOf(done).length;
    const recorded = Object.values(after.fighters).reduce(
      (sum, { gameRecord: { wins, losses, draws } }) => sum + wins + losses + draws,
      0,
    );
    expect(recorded).toBe(fought);
    expect(Object.values(after.fighters).filter((f) => f.lastFight).length).toBeGreaterThan(800);
    const { wins, losses } = totalRecord(Object.values(after.fighters)[0] ?? expect.fail());
    expect(wins + losses).toBeGreaterThan(0);
  });

  it('ninguém é escalado duas vezes ao mesmo tempo', () => {
    expect(hasRepeats(idsOf(after.events.filter(({ isDone }) => !isDone)))).toBe(false);
    for (const event of done) expect(hasRepeats(idsOf([event]))).toBe(false);
  });

  it('cinturão só em evento grande, de um a três por noite', () => {
    for (const { tier, bouts } of [...done, ...seasons.flatMap(({ events }) => events)]) {
      const belts = bouts.filter(hasBelt).length;
      expect(belts).toBeLessThanOrEqual(tier === 'fightNight' ? 0 : MAX_BELTS);
    }
    const counts = done.filter(({ tier }) => tier !== 'fightNight').map(({ bouts }) => bouts.filter(hasBelt).length);
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(counts).toContain(1);
    expect(counts).toContain(2);
    expect(new Set(done.map(({ tier }) => tier)).size).toBe(3);
  });

  it('o BMF é ocasional, só do UFC, e quem vence fica com o cinturão', () => {
    let total = 0;
    for (const { events, bmf } of seasons) {
      const bouts = events.flatMap((e) => (e.isDone ? e.bouts.filter((b) => b.isBmf).map((b) => ({ ...b, ...{ e } })) : []));
      total += bouts.length;
      expect(bouts.length).toBeLessThanOrEqual(2);
      expect(bouts.every(({ e }) => e.orgId === 'ufc')).toBe(true);
      const last = bouts.at(-1);
      expect(bmf.championId).toBe(last ? (last.result === 'red' ? last.redId : last.blueId) : 'ufc-diego-lopes');
    }
    expect(total).toBeGreaterThan(0);
  });

  it('separa card principal e preliminar', () => {
    const event = done.find(({ orgId }) => orgId === 'ufc');
    const { main, prelims } = splitCard(event?.bouts ?? []);
    expect(main).toHaveLength(5);
    expect([...main, ...prelims]).toEqual(event?.bouts);
  });

  it('ranking só muda na segunda e mostra quem subiu', () => {
    let career = start();
    let changes = 0;
    while (!isFightDay(career)) {
      const next = advanceDay(career);
      const isSame = JSON.stringify(next.divisions) === JSON.stringify(career.divisions);
      if (weekday(next.gameDate) !== 1) expect(isSame).toBe(true);
      else if (!isSame) changes += 1;
      career = next;
    }
    expect(changes).toBeGreaterThan(3);
    expect(career.divisions.some(({ movement }) => Object.values(movement).some((change) => change > 0))).toBe(true);
  });
});
