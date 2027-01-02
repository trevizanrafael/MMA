import { describe, expect, it } from 'vitest';
import { lookOf, type LookSource } from './look';

const fighter: LookSource = { id: 'a', heightCm: 178, divisionId: 'lightweight', limitKg: 70.3, tone: null };

describe('lookOf', () => {
  it('dá sempre a mesma aparência ao mesmo atleta', () => {
    expect(lookOf(fighter, 'red')).toEqual(lookOf(fighter, 'red'));
    expect(lookOf({ ...fighter, id: 'b' }, 'red')).not.toEqual(lookOf(fighter, 'red'));
  });

  it('usa a cor do canto e o tom da foto', () => {
    const look = lookOf({ ...fighter, tone: [200, 150, 120] }, 'blue');
    expect(look.tone).toEqual([200, 150, 120]);
    expect(look.gloves).not.toBe(lookOf(fighter, 'red').gloves);
  });

  it('separa corpo de peso-pesado e de peso leve, e divisões femininas', () => {
    const heavy = lookOf({ ...fighter, heightCm: 188, divisionId: 'heavyweight', limitKg: 120.2 }, 'red');
    expect(heavy.morphs.heavy).toBeGreaterThan(lookOf(fighter, 'red').morphs.heavy ?? 0);
    const woman = lookOf({ ...fighter, heightCm: null, divisionId: 'womens-strawweight', limitKg: 52.2 }, 'red');
    expect(woman).toMatchObject({ sex: 'female', beard: 0 });
    expect(woman.height).toBeGreaterThan(1.5);
    expect(woman.height).toBeLessThan(1.75);
  });
});
