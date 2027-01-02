export type Vec = [number, number, number];
/**
 * Postura em metros e radianos, no espaço do lutador: +z é o adversário, +x é a esquerda do lutador.
 * Mãos e pés são alvos; cotovelos e joelhos são só a direção para onde apontam.
 */
export interface Pose {
  hips: Vec;
  /** Giro, inclinação e tombo, nessa ordem. */
  hipsTurn: Vec;
  spine: Vec;
  head: Vec;
  handL: Vec;
  handR: Vec;
  elbowL: Vec;
  elbowR: Vec;
  footL: Vec;
  footR: Vec;
  footTurnL: Vec;
  footTurnR: Vec;
  kneeL: Vec;
  kneeR: Vec;
}
const KEYS = [
  'hips', 'hipsTurn', 'spine', 'head', 'handL', 'handR', 'elbowL', 'elbowR',
  'footL', 'footR', 'footTurnL', 'footTurnR', 'kneeL', 'kneeR',
] as const satisfies readonly (keyof Pose)[];

export const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;
export const mixVec = (a: Vec, b: Vec, amount: number): Vec => [mix(a[0], b[0], amount), mix(a[1], b[1], amount), mix(a[2], b[2], amount)];
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export function blend(from: Pose, to: Pose, amount: number): Pose {
  const out = { ...from };
  for (const key of KEYS) out[key] = mixVec(from[key], to[key], amount);
  return out;
}

const SWAP: Partial<Record<keyof Pose, keyof Pose>> = {
  handL: 'handR', handR: 'handL', elbowL: 'elbowR', elbowR: 'elbowL', footL: 'footR', footR: 'footL',
  footTurnL: 'footTurnR', footTurnR: 'footTurnL', kneeL: 'kneeR', kneeR: 'kneeL',
};
const TURNS = new Set<keyof Pose>(['hipsTurn', 'spine', 'head', 'footTurnL', 'footTurnR']);

/** Espelho esquerda-direita, para canhotos e para variar o lado no chão. */
export function mirror(pose: Pose): Pose {
  const out = { ...pose };
  for (const key of KEYS) {
    const [a, b, c] = pose[SWAP[key] ?? key];
    out[key] = TURNS.has(key) ? [-a, b, -c] : [-a, b, c];
  }
  return out;
}

const make = (changes: Partial<Pose>, from: Pose = GUARD): Pose => ({ ...from, ...changes });

/** Guarda de destro: pé e mão esquerdos na frente. */
export const GUARD: Pose = {
  hips: [0, 0.86, -0.03],
  hipsTurn: [-0.55, 0.08, 0],
  spine: [0.02, 0.2, 0],
  head: [-0.08, 0.16, 0],
  handL: [0.15, 1.33, 0.44],
  handR: [-0.12, 1.33, 0.26],
  elbowL: [0.45, -1, 0.1],
  elbowR: [-0.5, -1, -0.1],
  footL: [0.14, 0.085, 0.27],
  footR: [-0.19, 0.095, -0.3],
  footTurnL: [-0.15, 0, 0],
  footTurnR: [-0.75, 0.12, 0],
  kneeL: [0.15, 0, 1],
  kneeR: [-0.5, 0, 1],
};

export const BLOCK = make({
  hips: [0, 0.82, -0.06],
  spine: [0.02, 0.32, 0],
  head: [-0.05, 0.34, 0],
  handL: [0.11, 1.52, 0.27],
  handR: [-0.1, 1.51, 0.22],
  elbowL: [0.25, -1, 0.35],
  elbowR: [-0.25, -1, 0.35],
});
export const DAZED = make({
  hips: [0, 0.8, -0.08],
  spine: [0.1, 0.42, 0.14],
  head: [0.1, 0.5, 0.2],
  handL: [0.24, 1.12, 0.32],
  handR: [-0.24, 1.1, 0.24],
});
export const SLIP = make({
  hips: [-0.06, 0.74, 0],
  hipsTurn: [-0.3, 0.2, 0.05],
  spine: [0.15, 0.35, 0.42],
  head: [0, 0.25, 0.25],
  handL: [0.02, 1.26, 0.36],
  handR: [-0.24, 1.24, 0.24],
});

const KNEEL: Partial<Pose> = { footTurnL: [0, 1.25, 0], footTurnR: [0, 1.25, 0] };

/** Poses de chão. O de cima olha para a cabeça do de baixo, e os dois partem do mesmo ponto. */
export const TOP = {
  guard: make({
    ...KNEEL,
    hips: [0, 0.4, -0.42], hipsTurn: [0, 0.5, 0], spine: [0, 0.2, 0], head: [0, 0.5, 0],
    handL: [0.2, 0.36, 0.16], handR: [-0.2, 0.36, 0.16], elbowL: [1, 0.3, -0.3], elbowR: [-1, 0.3, -0.3],
    footL: [0.24, 0.1, -0.78], footR: [-0.24, 0.1, -0.78], kneeL: [0.35, -0.6, 1], kneeR: [-0.35, -0.6, 1],
  }),
  half: make({
    ...KNEEL,
    hips: [0.16, 0.34, -0.16], hipsTurn: [0.2, 0.85, 0], spine: [0, 0.2, 0], head: [0, 0.7, 0],
    handL: [0.26, 0.2, 0.52], handR: [-0.3, 0.16, 0.44], elbowL: [1, 0.4, -0.3], elbowR: [-1, 0.4, -0.3],
    footL: [0.42, 0.1, -0.62], footR: [-0.05, 0.1, -0.78], kneeL: [0.7, -0.5, 0.8], kneeR: [-0.1, -0.7, 0.8],
  }),
  mount: make({
    ...KNEEL,
    hips: [0, 0.4, 0.1], hipsTurn: [0, 0.3, 0], spine: [0, 0.25, 0], head: [0, 0.65, 0],
    handL: [0.17, 0.78, 0.42], handR: [-0.17, 0.78, 0.4], elbowL: [0.8, -0.6, -0.2], elbowR: [-0.8, -0.6, -0.2],
    footL: [0.27, 0.1, -0.3], footR: [-0.27, 0.1, -0.3], kneeL: [0.7, -0.5, 1], kneeR: [-0.7, -0.5, 1],
  }),
  back: make({
    ...KNEEL,
    hips: [0, 0.36, 0.02], hipsTurn: [0, 0.75, 0], spine: [0, 0.25, 0], head: [0, 0.8, 0],
    handL: [0.2, 0.5, 0.5], handR: [-0.2, 0.52, 0.48], elbowL: [0.8, -0.2, -0.4], elbowR: [-0.8, -0.2, -0.4],
    footL: [0.28, 0.1, -0.4], footR: [-0.28, 0.1, -0.4], kneeL: [0.7, -0.5, 1], kneeR: [-0.7, -0.5, 1],
  }),
};
const ON_BACK = make({
  hips: [0, 0.14, 0], hipsTurn: [0, -1.42, 0], spine: [0, 0.3, 0], head: [0, -0.85, 0],
  handL: [0.13, 0.44, -0.5], handR: [-0.13, 0.44, -0.48], elbowL: [1, -0.5, 0.4], elbowR: [-1, -0.5, 0.4],
  footTurnL: [0, -0.5, 0], footTurnR: [0, -0.5, 0],
});
export const BOTTOM = {
  guard: make({
    footL: [0.3, 0.5, 0.5], footR: [-0.3, 0.48, 0.52], kneeL: [0.9, 0.8, -0.3], kneeR: [-0.9, 0.8, -0.3],
  }, ON_BACK),
  half: make({
    footL: [0.34, 0.1, 0.46], footR: [-0.02, 0.18, 0.62], kneeL: [0.5, 1, 0.1], kneeR: [-0.4, 1, 0.2],
  }, ON_BACK),
  mount: make({
    footL: [0.17, 0.09, 0.44], footR: [-0.17, 0.09, 0.48], kneeL: [0.15, 1, 0.2], kneeR: [-0.15, 1, 0.2],
    footTurnL: [0, 0, 0], footTurnR: [0, 0, 0],
  }, ON_BACK),
  back: make({
    hips: [0, 0.16, 0], hipsTurn: [Math.PI, 1.4, 0], spine: [0, -0.1, 0], head: [Math.PI, 1.1, 0],
    handL: [-0.17, 0.16, -0.72], handR: [0.17, 0.16, -0.72], elbowL: [-1, 0.1, 0.5], elbowR: [1, 0.1, 0.5],
    footL: [-0.17, 0.1, 0.84], footR: [0.17, 0.1, 0.86], kneeL: [-0.3, -1, 0], kneeR: [0.3, -1, 0],
    footTurnL: [Math.PI, 1.3, 0], footTurnR: [Math.PI, 1.3, 0],
  }, ON_BACK),
};
/** Apagado, de costas no chão. */
export const OUT_COLD = make({
  hips: [0, 0.13, -0.3], hipsTurn: [0.1, -1.5, 0], spine: [0.05, -0.02, 0], head: [0.5, -1.45, 0],
  handL: [0.62, 0.08, -0.62], handR: [-0.58, 0.08, -0.35], elbowL: [0.6, -0.4, 0.4], elbowR: [-0.6, -0.4, 0.4],
  footL: [0.26, 0.08, 0.5], footR: [-0.16, 0.08, 0.42], kneeL: [0.6, 1, 0.2], kneeR: [-0.5, 1, 0.2],
  footTurnL: [0.5, -0.7, 0], footTurnR: [-0.5, -0.4, 0],
});
/** Batendo em retirada do adversário, ajoelhado. */
export const BEATEN = make({
  ...KNEEL,
  hips: [0, 0.38, -0.1], hipsTurn: [0, 0.35, 0], spine: [0, 0.5, 0], head: [0, 0.85, 0],
  handL: [0.2, 0.42, 0.2], handR: [-0.2, 0.42, 0.2],
  footL: [0.18, 0.1, -0.5], footR: [-0.18, 0.1, -0.5], kneeL: [0.3, -0.5, 1], kneeR: [-0.3, -0.5, 1],
});
export const VICTORY = make({
  hips: [0, 0.91, 0], hipsTurn: [0, -0.04, 0], spine: [0, -0.1, 0], head: [0, -0.15, 0],
  handL: [0.42, 1.98, 0.08], handR: [-0.42, 1.98, 0.08], elbowL: [1, 0, -0.2], elbowR: [-1, 0, -0.2],
  footL: [0.2, 0.085, 0.02], footR: [-0.2, 0.085, -0.02], footTurnL: [0.2, 0, 0], footTurnR: [-0.2, 0, 0],
  kneeL: [0.2, 0, 1], kneeR: [-0.2, 0, 1],
});
/** Esperando o gongo ou ouvindo o canto. */
export const REST = make({
  hips: [0, 0.9, 0], hipsTurn: [-0.1, 0.02, 0], spine: [0, 0.08, 0], head: [0, 0.05, 0],
  handL: [0.3, 0.98, 0.16], handR: [-0.3, 0.98, 0.14], elbowL: [0.7, -0.5, -0.8], elbowR: [-0.7, -0.5, -0.8],
  footL: [0.16, 0.085, 0.06], footR: [-0.16, 0.085, -0.04], footTurnL: [0.15, 0, 0], footTurnR: [-0.3, 0, 0],
  kneeL: [0.1, 0, 1], kneeR: [-0.2, 0, 1],
});
/** Punho erguido para a torcida, na chegada ao octógono. */
export const SALUTE = make({
  spine: [-0.12, -0.06, 0], head: [0.1, -0.16, 0],
  handL: [0.28, 0.86, 0.1], handR: [-0.3, 2.02, 0.14], elbowL: [0.4, -0.3, -1], elbowR: [-1, -0.1, 0],
}, REST);
/** Encarada: peito aberto e queixo baixo. */
export const STARE = make({
  hips: [0, 0.9, 0.02], hipsTurn: [0, 0.03, 0], spine: [0, 0.05, 0], head: [0, 0.14, 0],
  handL: [0.29, 0.84, 0.08], handR: [-0.29, 0.84, 0.06], elbowL: [0.4, -0.3, -1], elbowR: [-0.4, -0.3, -1],
}, REST);
