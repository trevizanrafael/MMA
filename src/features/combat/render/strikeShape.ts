import { mixVec, type Pose, type Vec } from './pose';

/** Pontos do adversário no espaço de quem ataca. */
export interface Aim {
  head: Vec;
  body: Vec;
  legs: Vec;
}
/**
 * Muda a guarda para o golpe. `p` é a força do momento: 0 em guarda, 1 no contato, 0 na volta.
 * `phase` só avança: 0 no começo, 1 no contato, 2 no fim.
 */
export type Shape = (pose: Pose, aim: Aim, p: number, phase: number) => Partial<Pose>;

/** Curva do punho e do pé: sai da guarda, passa por `via` e chega ao alvo. */
export function arc(from: Vec, via: Vec, to: Vec, t: number): Vec {
  return mixVec(mixVec(from, via, t), mixVec(via, to, t), t);
}
/** Recua o alvo para o punho encostar, não atravessar. */
export const short = ([x, y, z]: Vec, gap: number): Vec => {
  const length = Math.hypot(x, z) || 1;
  return [x - (x / length) * gap, y, z - (z / length) * gap];
};
