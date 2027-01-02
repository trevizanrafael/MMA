import { describe, expect, it } from 'vitest';
import type { AthleteLook } from './athleteLooks';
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

  it('usa a modelagem própria do atleta e mantém a cor do canto', () => {
    const special: AthleteLook = {
      morphs: { muscle: 0.3, jaw: 0.5 },
      tone: [180, 120, 90],
      hair: null,
      hairColor: [20, 17, 16],
      fur: { top: 1, side: 0.5, beard: 1, chin: 2, curl: 0 },
    };
    const look = lookOf({ ...fighter, tone: [200, 150, 120] }, 'red', special);
    expect(look).toMatchObject({ tone: [180, 120, 90], masks: 'athletes/a-hair.webp', tattoo: 'athletes/a-ink.webp' });
    expect(look.morphs).toMatchObject({ muscle: 0.3, jaw: 0.5 });
    expect(look.morphs.nose).toBeUndefined();
    expect(look.gloves).toBe(lookOf(fighter, 'red').gloves);
  });
});
