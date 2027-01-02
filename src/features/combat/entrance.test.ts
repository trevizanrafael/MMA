import { describe, expect, it } from 'vitest';
import { stagingAt, type Staging } from './entranceScript';
import { strideAt } from './render/stride';

const FRAME = 1 / 60;
function film(venue: 'arena' | 'yard'): Staging[] {
  const frames: Staging[] = [];
  for (let time = 0; time < 60; time += FRAME) {
    const staging = stagingAt(time, venue);
    if (!staging) break;
    frames.push(staging);
  }
  return frames;
}

describe.each(['arena', 'yard'] as const)('entrada: %s', (venue) => {
  const frames = film(venue);

  it('mostra azul, vermelho e a encarada, em menos de 25 segundos', () => {
    const cues = frames.map(({ cue }) => `${cue.kind} ${cue.side ?? ''}`.trim());
    expect(cues.filter((cue, index) => cue !== cues[index - 1])).toEqual(['walk blue', 'salute blue', 'walk red', 'salute red', 'faceOff']);
    expect(frames.length * FRAME).toBeLessThan(25);
  });

  it('ninguém pula de lugar no meio de uma cena', () => {
    frames.forEach((frame, index) => {
      const before = frames[index - 1];
      if (!before || before.shot !== frame.shot) return;
      for (const side of ['red', 'blue'] as const) {
        expect(Math.abs(frame.actors[side].x - before.actors[side].x)).toBeLessThan(0.04);
      }
    });
  });

  it('ninguém atravessa o portão fechado', () => {
    for (const { cue, actors, gate } of frames) {
      if (!cue.side) continue;
      const x = Math.abs(actors[cue.side].x);
      if (x > 4.3 && x < 5) expect(gate).toBe(1);
    }
  });
});

it('o pé no chão recua exatamente o que o corpo avança', () => {
  for (let travel = 0.05; travel < 0.7; travel += 0.05) {
    const [now, next] = [strideAt(travel).footL, strideAt(travel + 0.02).footL];
    expect((now?.[2] ?? 0) - (next?.[2] ?? 0)).toBeCloseTo(0.02, 5);
  }
});
