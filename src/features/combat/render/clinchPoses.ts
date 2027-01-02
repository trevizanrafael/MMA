import type { MoveId } from '../../../domain/combat/moves';
import type { Clinch } from '../../../domain/combat/state';
import { clamp, GUARD, mix, mixVec, type Pose, type Vec } from './pose';
import { arc, type Aim, type Shape } from './strikeShape';

const near = ([x, y, z]: Vec, dx: number, dy: number, dz: number): Vec => [x + dx, y + dy, z + dz];

/** Agarrados: as mãos seguem o corpo do outro, e cada cabeça vai para a sua direita, para não se atravessarem. */
export function clinchPose({ isFence }: Clinch, isHolder: boolean, { head, body }: Aim): Pose {
  if (isHolder && isFence) {
    // Prensando: quadril baixo, cabeça no peito e os braços por baixo dos dele.
    return {
      ...GUARD,
      hips: [-0.1, 0.8, -0.16], hipsTurn: [-0.15, 0.42, 0], spine: [0.1, 0.12, 0.1], head: [0.35, 0.3, 0.15],
      handL: near(body, 0.19, -0.04, 0.06), handR: near(body, -0.19, -0.1, 0.06), elbowL: [1, -0.5, -0.2], elbowR: [-1, -0.5, -0.2],
      footL: [0.15, 0.085, 0.06], footR: [-0.22, 0.1, -0.5], footTurnR: [-0.35, 0.35, 0],
    };
  }
  if (isHolder) {
    // Pegada na nuca, com os cotovelos fechados.
    return {
      ...GUARD,
      hips: [-0.08, 0.87, -0.1], hipsTurn: [-0.25, 0.2, 0], spine: [0.05, 0.14, 0.12], head: [0.3, 0.26, 0.15],
      handL: near(head, 0.07, -0.1, 0.09), handR: near(head, -0.08, -0.13, 0.08), elbowL: [0.5, -1, 0.1], elbowR: [-0.5, -1, 0.1],
      footL: [0.16, 0.085, 0.06], footR: [-0.2, 0.095, -0.38],
    };
  }
  return {
    ...GUARD,
    hips: [-0.1, isFence ? 0.84 : 0.85, isFence ? -0.08 : -0.12], hipsTurn: [-0.2, isFence ? -0.04 : 0.28, 0],
    spine: [0.05, isFence ? 0.02 : 0.2, 0.12], head: [0.25, isFence ? 0.12 : 0.42, 0.1],
    handL: near(body, 0.2, 0.1, -0.02), handR: near(head, -0.17, -0.2, 0.05), elbowL: [0.9, -0.7, -0.2], elbowR: [-0.8, -0.8, 0],
    footL: [0.18, 0.085, 0.06], footR: [-0.22, 0.095, isFence ? -0.14 : -0.34],
  };
}

const knee = (isHead: boolean): Shape => (pose, aim, p) => {
  const e = clamp(p);
  return {
    footR: arc(pose.footR, [-0.16, 0.3, -0.25], [-0.06, isHead ? 0.82 : 0.58, 0.05], e),
    kneeR: mixVec(pose.kneeR, [-0.12, isHead ? 1.2 : 0.7, 1], clamp(p * 2)),
    footTurnR: [0, 0.9 * e, 0],
    hips: [pose.hips[0], pose.hips[1] + (isHead ? 0.1 : 0.05) * e, pose.hips[2] + 0.1 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 0.25, p), pose.hipsTurn[1] - (isHead ? 0.45 : 0.36) * e, 0],
    spine: [pose.spine[0], pose.spine[1] + 0.2 * e, pose.spine[2]],
    handL: isHead ? near(aim.head, 0.07, -0.04 - 0.1 * e, 0.07) : pose.handL,
    handR: isHead ? near(aim.head, -0.08, -0.06 - 0.1 * e, 0.06) : pose.handR,
  };
};

/** Golpes e disputas de quem está agarrado. */
export const CLINCHED: Partial<Record<MoveId, Shape>> = {
  cPunch: (pose, aim, p) => ({
    handR: arc(pose.handR, [-0.52, aim.head[1] - 0.16, 0.08], [aim.head[0] - 0.1, aim.head[1] - 0.05, aim.head[2] - 0.08], p < 0 ? p * 3 : p),
    elbowR: [-1, -0.3, -0.2],
    hipsTurn: [mix(pose.hipsTurn[0], 0.35, p), pose.hipsTurn[1], 0],
    spine: [mix(pose.spine[0], 0.3, p), pose.spine[1], pose.spine[2]],
  }),
  cElbow: (pose, aim, p) => ({
    handR: arc(pose.handR, [-0.42, 1.46, 0.02], [0.14, aim.head[1] - 0.08, Math.min(0.28, aim.head[2] - 0.2)], clamp(p, -0.2)),
    elbowR: mixVec(pose.elbowR, [-0.6, 0.35, 1], clamp(p * 2)),
    hipsTurn: [mix(pose.hipsTurn[0], 0.6, p), pose.hipsTurn[1], 0],
    spine: [mix(pose.spine[0], 0.45, p), pose.spine[1], pose.spine[2]],
  }),
  cKnee: knee(false),
  cHeadKnee: knee(true),
  drive: (pose, aim, p) => {
    const e = clamp(p);
    return {
      hips: [pose.hips[0], pose.hips[1] - 0.1 * e, pose.hips[2] - 0.08 * e],
      hipsTurn: [pose.hipsTurn[0], pose.hipsTurn[1] + 0.25 * e, 0],
      handL: mixVec(pose.handL, near(aim.body, 0.19, -0.04, 0.04), e),
      handR: mixVec(pose.handR, near(aim.body, -0.19, -0.1, 0.04), e),
    };
  },
  turn: (pose, _aim, p) => ({
    hips: [pose.hips[0] - 0.06 * p, pose.hips[1] - 0.06 * p, pose.hips[2]],
    hipsTurn: [pose.hipsTurn[0] + 0.7 * p, pose.hipsTurn[1], 0],
    spine: [pose.spine[0] + 0.35 * p, pose.spine[1], pose.spine[2] + 0.1 * p],
  }),
  breakOff: (pose, aim, p) => {
    const e = clamp(p);
    return {
      handL: mixVec(pose.handL, near(aim.body, 0.1, 0.12, -0.14), e),
      handR: mixVec(pose.handR, near(aim.body, -0.1, 0.12, -0.14), e),
      hips: [pose.hips[0], pose.hips[1], pose.hips[2] - 0.08 * e],
      hipsTurn: [pose.hipsTurn[0], pose.hipsTurn[1] - 0.12 * e, 0],
    };
  },
};

/** O bote: as duas mãos buscam a nuca. */
export const REACH: Shape = (pose, { head }, p) => {
  const e = clamp(p * 1.2);
  return {
    handL: mixVec(pose.handL, near(head, 0.1, -0.1, 0.02), e),
    handR: mixVec(pose.handR, near(head, -0.1, -0.12, 0.02), e),
    hips: [pose.hips[0], pose.hips[1] - 0.05 * e, pose.hips[2] + 0.1 * e],
    hipsTurn: [mix(pose.hipsTurn[0], -0.2, e), pose.hipsTurn[1] + 0.1 * e, 0],
  };
};
