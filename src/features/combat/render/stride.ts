import { mix, REST, smooth, type Pose, type Vec } from './pose';

/** Metros percorridos em dois passos, e a parte do ciclo em que o pé fica no chão. */
const CYCLE = 1.3;
const STANCE = 0.6;
/** Meio passo: o pé plantado recua exatamente o que o corpo avança. */
const REACH = (CYCLE * STANCE) / 2;

/** Tronco de quem caminha para a luta; pernas e braços vêm de `strideAt`. */
export const WALK: Pose = { ...REST, spine: [0, 0.1, 0], head: [0, 0.1, 0], hipsTurn: [0, 0.05, 0] };

function footAt(phase: number): { z: number; lift: number; pitch: number } {
  if (phase < STANCE) {
    const t = phase / STANCE;
    const heel = smooth((t - 0.65) / 0.35);
    return { z: mix(REACH, -REACH, t), lift: heel * 0.07, pitch: heel * 0.6 - smooth(1 - t * 6) * 0.25 };
  }
  const t = (phase - STANCE) / (1 - STANCE);
  return { z: mix(-REACH, REACH, smooth(t)), lift: mix(0.07, 0, t) + Math.sin(t * Math.PI) * 0.07, pitch: mix(0.6, -0.25, smooth(t)) };
}

/** Passada em função da distância andada, para o pé nunca patinar. */
export function strideAt(travel: number): Partial<Pose> {
  const phase = (((travel / CYCLE) % 1) + 1) % 1;
  const left = footAt(phase);
  const right = footAt((phase + 0.5) % 1);
  const swing = (left.z - right.z) / 2;
  const beat = Math.cos(phase * Math.PI * 4);
  const foot = (side: number, { z, lift }: typeof left): Vec => [side * 0.11, 0.085 + lift, z];
  return {
    hips: [Math.sin(phase * Math.PI * 2) * 0.025, 0.855 - beat * 0.014, 0],
    hipsTurn: [-swing * 0.3, 0.05, 0],
    spine: [swing * 0.75, 0.1, 0],
    footL: foot(1, left), footR: foot(-1, right),
    footTurnL: [0.12, left.pitch, 0], footTurnR: [-0.12, right.pitch, 0],
    kneeL: [0.12, 0, 1], kneeR: [-0.12, 0, 1],
    handL: [0.27, 0.88 - swing * 0.12, 0.1 - swing * 0.7], handR: [-0.27, 0.88 + swing * 0.12, 0.1 + swing * 0.7],
    elbowL: [0.3, -0.3, -1], elbowR: [-0.3, -0.3, -1],
  };
}
