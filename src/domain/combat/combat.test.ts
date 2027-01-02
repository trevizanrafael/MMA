import { describe, expect, it, vi } from 'vitest';
import { isValidEnding } from '../fight/ending.ts';
import { createRandom } from '../random/random.ts';
import { createBrain, EDGES, type Level } from './ai.ts';
import { stepCombat, STEP } from './combat.ts';
import { createCombat, IDLE, skillsFrom, startRound, type Combat, type Intent } from './state.ts';

// Centenas de lutas simuladas: numa máquina ocupada passam dos 5 segundos padrão.
vi.setConfig({ testTimeout: 30_000 });

const corner = (ovr: number, seed: number) => ({ skills: skillsFrom(ovr, null, createRandom(seed)), isSouthpaw: false });

function fightOut(seed: number, red: number, blue: number, rounds: 3 | 5 = 3, level: Level = 'normal', edge = 1): Combat {
  const random = createRandom(seed);
  const combat = createCombat(corner(red, seed + 1), { ...corner(blue, seed + 2), edge }, rounds, 60);
  const brains = { red: createBrain('red', level, random), blue: createBrain('blue', level, random) };
  for (let step = 0; step < rounds * 60 * 61 && !combat.finish; step += 1) {
    if (combat.isResting) startRound(combat);
    stepCombat(combat, { red: brains.red(combat, STEP), blue: brains.blue(combat, STEP) }, random);
  }
  return combat;
}
const outcomeOf = ({ finish }: Combat) => (finish?.winner === 'red' ? 'win' : finish?.winner === 'blue' ? 'loss' : 'draw');

describe('luta', () => {
  it('sempre termina, com um final que o save aceita', () => {
    const methods = new Map<string, number>();
    for (let seed = 0; seed < 120; seed += 1) {
      const combat = fightOut(seed * 7, 80, 80);
      if (!combat.finish) throw new Error('luta sem fim');
      expect(isValidEnding(combat.finish.ending, outcomeOf(combat), 3)).toBe(true);
      methods.set(combat.finish.ending.method, (methods.get(combat.finish.ending.method) ?? 0) + 1);
    }
    if (process.env.SHOW) console.log(Object.fromEntries(methods));
    // Variedade: nenhum jeito de acabar domina nem some.
    for (const method of ['ko', 'tko', 'submission', 'decision']) expect(methods.get(method) ?? 0, method).toBeGreaterThan(5);
  });

  it('a mesma semente dá a mesma luta', () => {
    expect(fightOut(42, 80, 84)).toEqual(fightOut(42, 80, 84));
  });

  it('os cantos são justos, e o OVR maior vence mais', () => {
    const wins = (red: number, blue: number) =>
      Array.from({ length: 120 }, (_, seed) => outcomeOf(fightOut(seed * 13 + 5, red, blue))).filter((outcome) => outcome === 'win').length;
    const even = wins(80, 80);
    const better = wins(90, 78);
    if (process.env.SHOW) console.log({ even, better });
    expect(even).toBeGreaterThan(42);
    expect(even).toBeLessThan(78);
    expect(better).toBeGreaterThan(80);
  });
});

it('a dificuldade muda de verdade a chance do jogador', () => {
  const wins = (level: Level) =>
    Array.from({ length: 60 }, (_, seed) => outcomeOf(fightOut(seed * 11 + 3, 80, 80, 3, 'normal', EDGES[level]))).filter((outcome) => outcome === 'win').length;
  expect(wins('easy')).toBeGreaterThan(wins('hard') + 15);
});

it('o computador nunca fica parado esperando diante de um adversário imóvel', () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    const random = createRandom(seed);
    const combat = createCombat(corner(87, seed + 1), corner(82, seed + 2), 3, 45);
    const brain = createBrain('blue', 'normal', random);
    let quiet = 0;
    while (!combat.finish && !combat.isResting) {
      stepCombat(combat, { blue: brain(combat, STEP) }, random);
      quiet = combat.blue.move || combat.submission ? 0 : quiet + STEP;
      expect(quiet, `semente ${seed}`).toBeLessThan(7);
    }
  }
});

describe('golpes', () => {
  const close = () => {
    const combat = createCombat(corner(80, 1), corner(80, 2), 3, 60);
    combat.red.x = -0.5;
    combat.blue.x = 0.5;
    return combat;
  };
  const run = (combat: Combat, red: Partial<Intent>, blue: Partial<Intent>, seconds: number, seed = 3) => {
    const random = createRandom(seed);
    let first = true;
    for (let time = 0; time < seconds; time += STEP) {
      stepCombat(combat, { red: { ...IDLE, ...red, move: first ? (red.move ?? null) : null }, blue: { ...IDLE, ...blue } }, random);
      first = false;
    }
  };

  it('guarda alta reduz o dano do mesmo golpe', () => {
    const open = close();
    const blocked = close();
    run(open, { move: 'cross' }, {}, 0.5);
    run(blocked, { move: 'cross' }, { isBlocking: true }, 0.5);
    expect(open.blue.health.head).toBeLessThan(100);
    expect(blocked.blue.health.head).toBeGreaterThan(open.blue.health.head);
  });

  it('de longe ninguém acerta, e os dois nunca se atravessam nem saem da grade', () => {
    const combat = createCombat(corner(80, 1), corner(80, 2), 3, 60);
    run(combat, { move: 'hook' }, {}, 0.6);
    expect(combat.blue.health.head).toBe(100);
    run(combat, { x: 1 }, { x: 1 }, 8);
    expect(Math.hypot(combat.blue.x, combat.blue.z)).toBeLessThan(4.35);
    expect(combat.red.x).toBeLessThan(combat.blue.x - 0.6);
  });

  it('o chute frontal afasta mesmo na guarda', () => {
    const combat = close();
    run(combat, { move: 'frontKick' }, { isBlocking: true }, 0.9);
    expect(combat.blue.x - combat.red.x).toBeGreaterThan(1.3);
  });

  it('errar um golpe rodado deixa aberto; errar um jab, não', () => {
    const miss = (move: 'wheelKick' | 'jab') => {
      const combat = createCombat(corner(80, 1), corner(80, 2), 3, 60);
      let stun = 0;
      for (let time = 0; time < 0.8; time += STEP) {
        stepCombat(combat, { red: { ...IDLE, move: time === 0 ? move : null } }, createRandom(3));
        stun = Math.max(stun, combat.red.stun);
      }
      return stun;
    };
    expect(miss('wheelKick')).toBeGreaterThan(0.3);
    expect(miss('jab')).toBe(0);
  });

  const clinched = (holder: 'red' | 'blue' = 'red') => {
    const combat = close();
    combat.clinch = { holder, isFence: false, idle: 0, turn: 0 };
    return combat;
  };

  it('agarrar só funciona de perto, e aí a distância trava', () => {
    const far = createCombat(corner(80, 1), corner(80, 2), 3, 60);
    run(far, { move: 'clinch' }, {}, 0.6);
    expect(far.clinch).toBeNull();
    const held = Array.from({ length: 20 }, (_, seed) => {
      const combat = close();
      run(combat, { move: 'clinch' }, { x: 1 }, 1, seed + 1);
      return combat;
    }).filter(({ clinch }) => clinch);
    expect(held.length).toBeGreaterThan(7);
    for (const { clinch, red, blue } of held) {
      expect(clinch?.holder).toBe('red');
      expect(Math.hypot(red.x - blue.x, red.z - blue.z)).toBeCloseTo(0.48, 1);
    }
  });

  it('quem segura leva o outro até a grade e manda no round', () => {
    const combat = clinched();
    combat.red.x = 2.5;
    combat.blue.x = 3.2;
    run(combat, { move: 'drive' }, {}, 1);
    expect(combat.clinch?.isFence).toBe(true);
    expect(Math.hypot(combat.blue.x, combat.blue.z)).toBeGreaterThan(Math.hypot(combat.red.x, combat.red.z));
    expect(Math.hypot(combat.blue.x, combat.blue.z)).toBeLessThan(4.51);
    expect(combat.red.stats.control).toBeGreaterThan(combat.blue.stats.control);
  });

  it('inverter na grade troca quem está de costas para ela', () => {
    const results = Array.from({ length: 20 }, (_, seed) => {
      const combat = clinched('blue');
      combat.red.x = 4.4;
      combat.blue.x = 3.9;
      run(combat, {}, {}, 0.1);
      expect(combat.clinch?.isFence).toBe(true);
      run(combat, { move: 'turn' }, {}, 1.2, seed + 1);
      return combat;
    }).filter(({ clinch }) => clinch?.holder === 'red');
    expect(results.length).toBeGreaterThan(3);
    for (const { red, blue } of results) expect(Math.hypot(blue.x, blue.z)).toBeGreaterThan(Math.hypot(red.x, red.z) + 0.3);
  });

  it('o arremesso só sai do clinch e cai por cima, fora da guarda', () => {
    const loose = close();
    run(loose, { move: 'throw' }, {}, 0.8);
    expect(loose.ground).toBeNull();
    const landed = Array.from({ length: 20 }, (_, seed) => {
      const combat = clinched();
      run(combat, { move: 'throw' }, {}, 0.6, seed + 1);
      return combat;
    }).filter(({ ground }) => ground !== null);
    expect(landed.length).toBeGreaterThan(4);
    for (const { ground, clinch } of landed) {
      expect(ground).toMatchObject({ top: 'red', position: expect.stringMatching(/half|mount/) as string });
      expect(clinch).toBeNull();
    }
  });

  it('clinch parado é separado pelo árbitro, e quem segura solta quando quer', () => {
    const idle = clinched();
    run(idle, {}, {}, 6.5);
    expect(idle.clinch).toBeNull();
    expect(idle.blue.x - idle.red.x).toBeGreaterThan(0.9);
    const free = clinched();
    run(free, { move: 'breakOff' }, {}, 0.5);
    expect(free.clinch).toBeNull();
  });

  it('por baixo dá para bater, e a pedalada só sai da guarda', () => {
    const grounded = (position: 'guard' | 'mount', move: 'bElbow' | 'upKick') => {
      const combat = close();
      combat.ground = { top: 'blue', position, idle: 0 };
      run(combat, { move }, {}, 0.6);
      return combat.red.stats.landed;
    };
    expect(grounded('mount', 'bElbow')).toBe(1);
    expect(grounded('guard', 'upKick')).toBe(1);
    expect(grounded('mount', 'upKick')).toBe(0);
  });

  it('quem está por cima pode largar a posição', () => {
    const combat = close();
    combat.ground = { top: 'red', position: 'guard', idle: 0 };
    run(combat, { move: 'backOut' }, {}, 0.8);
    expect(combat.ground).toBeNull();
  });

  it('chão parado volta em pé', () => {
    const combat = close();
    combat.ground = { top: 'red', position: 'mount', idle: 0 };
    run(combat, {}, {}, 9.2);
    expect(combat.ground).toBeNull();
    expect(combat.red.stats.control).toBeGreaterThan(20);
  });
});
