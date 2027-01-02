import { describe, expect, it } from 'vitest';
import type { CombatEvent } from '../../domain/combat/state';
import { BlowFilter, impactOf, Tempo } from './impact';

const hit = (damage: number, changes: Partial<Extract<CombatEvent, { type: 'hit' }>> = {}): CombatEvent => ({
  type: 'hit', by: 'blue', move: 'cross', part: 'head', damage, isBlocked: false, isHeavy: damage > 4.4, ...changes,
});

describe('impacto dos golpes', () => {
  it('cresce com a força e quase some na guarda', () => {
    const [blocked, light, heavy, crushing] = [hit(5, { isBlocked: true, isHeavy: false }), hit(2), hit(5), hit(9)].map(impactOf);
    const shakes = [blocked, light, heavy, crushing].map((impact) => impact?.shake ?? 0);
    expect(shakes).toEqual([...shakes].sort((a, b) => a - b));
    expect(blocked?.freeze).toBe(0);
    expect(crushing?.slow).toBeGreaterThan(0);
  });

  it('trava o tempo, corre devagar e volta ao normal', () => {
    const tempo = new Tempo();
    tempo.feel(impactOf(hit(9)));
    const passed = Array.from({ length: 60 }, () => tempo.pass(1 / 60) * 60);
    expect(passed[0]).toBeLessThan(0.2);
    expect(passed[15]).toBeCloseTo(0.36);
    expect(passed.at(-1)).toBe(1);
  });

  it('pinta o lado de onde veio a pancada', () => {
    expect(new BlowFilter().read(hit(5), 1, true)).toMatchObject({ isTaken: true, from: 'right', force: 'heavy' });
    expect(new BlowFilter().read(hit(5, { part: 'legs' }), 1, true)?.from).toBe('below');
    expect(new BlowFilter().read(hit(5, { by: 'red' }), 1, true)).toBeNull();
    expect(new BlowFilter().read(hit(9, { by: 'red' }), 1, true)?.isTaken).toBe(false);
  });

  it('nunca pisca mais de três vezes por segundo', () => {
    const filter = new BlowFilter();
    const flashes = Array.from({ length: 100 }, (_, step) => filter.read(hit(9), step / 100, false)).filter(Boolean);
    expect(flashes.length).toBeLessThanOrEqual(3);
  });
});
