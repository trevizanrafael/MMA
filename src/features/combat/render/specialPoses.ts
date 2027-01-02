import type { MoveId } from '../../../domain/combat/moves';
import { clamp, mix, mixVec, smooth, type Pose, type Vec } from './pose';
import { arc, short, type Shape } from './strikeShape';

const POINTS = ['hips', 'handL', 'handR', 'footL', 'footR'] as const;
const POLES = ['elbowL', 'elbowR', 'kneeL', 'kneeR'] as const;
const TURNS = ['hipsTurn', 'head', 'footTurnL', 'footTurnR'] as const;

/** Gira o corpo inteiro em torno de um ponto do chão perto do pé de apoio. */
function spun(pose: Pose, angle: number): Pose {
  const [px, pz] = [pose.footL[0] * 0.6, pose.footL[2] * 0.5];
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const turn = ([x, y, z]: Vec, ox: number, oz: number): Vec => [
    ox + (x - ox) * cos + (z - oz) * sin, y, oz - (x - ox) * sin + (z - oz) * cos,
  ];
  const out = { ...pose };
  for (const key of POINTS) out[key] = turn(pose[key], px, pz);
  for (const key of POLES) out[key] = turn(pose[key], 0, 0);
  for (const key of TURNS) out[key] = [pose[key][0] + angle, pose[key][1], pose[key][2]];
  return out;
}
/** Giro pelas costas: chega a `contact` na hora do golpe e completa a volta depois dele. */
const spinAt = (phase: number, contact: number) =>
  phase < 1 ? contact * phase ** 1.25 : mix(contact, -2 * Math.PI, smooth(phase - 1));
/** O rosto vira antes do corpo, para achar o alvo por cima do ombro. */
const spot = (pose: Pose, phase: number): Vec => [pose.head[0] - 1.1 * Math.sin(clamp(phase) * Math.PI * 0.8), pose.head[1], 0];
/** Ponto que varre um círculo em volta do lutador e passa pelo alvo no contato. */
const sweep = ([x, y, z]: Vec, lag: number): Vec => {
  const angle = Math.atan2(x, z) + lag;
  const radius = Math.hypot(x, z);
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
};
const SIDE_ON = -1.5 * Math.PI;

/** Golpes menos comuns: chute frontal, giratórios, cotovelada e arremesso. */
export const SPECIAL: Partial<Record<MoveId, Shape>> = {
  frontKick: (pose, aim, p) => ({
    footR: arc(pose.footR, [-0.1, 0.95, 0.2], short(aim.body, 0.1), clamp(p)),
    kneeR: mixVec(pose.kneeR, [-0.15, 1, 0.5], clamp(p * 2)),
    footTurnR: [mix(pose.footTurnR[0], 0, p), mix(pose.footTurnR[1], -1.25, clamp(p * 1.5)), 0],
    footTurnL: [mix(pose.footTurnL[0], 0.5, p), 0, 0],
    hips: [0.03 * p, pose.hips[1] + 0.05 * p, pose.hips[2] + 0.14 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 0.1, p), pose.hipsTurn[1] - 0.42 * p, 0],
    spine: [0, pose.spine[1] + 0.1 * p, 0],
    handR: mixVec(pose.handR, [-0.34, 1.05, 0.05], clamp(p)),
  }),
  spinKick: (pose, aim, p, phase) => {
    const angle = spinAt(phase, -Math.PI);
    const body = spun(pose, angle);
    const e = clamp(p);
    return {
      ...body,
      head: spot(body, phase),
      hips: [body.hips[0], body.hips[1] + 0.04 * e, body.hips[2] - 0.05 * e],
      hipsTurn: [body.hipsTurn[0] + 0.5 * e, body.hipsTurn[1] + 0.75 * e, 0],
      footR: arc(body.footR, [body.hips[0] - 0.1, 0.7, body.hips[2] + 0.1], short(aim.body, 0.08), e),
      kneeR: mixVec(body.kneeR, [-0.5, -0.8, -0.3], e),
      footTurnR: [mix(body.footTurnR[0], angle, e), mix(body.footTurnR[1], 1.35, e), 0],
    };
  },
  wheelKick: (pose, aim, p, phase) => {
    const angle = spinAt(phase, SIDE_ON);
    const body = spun(pose, angle);
    const e = clamp(p * 1.25);
    return {
      ...body,
      head: spot(body, phase),
      hips: [body.hips[0], body.hips[1] + 0.06 * e, body.hips[2] - 0.06 * e],
      hipsTurn: [body.hipsTurn[0] + 0.45 * e, body.hipsTurn[1], -0.85 * e],
      spine: [0, 0.1, -0.25 * e],
      footR: mixVec(body.footR, sweep(short(aim.head, 0.02), angle - SIDE_ON), e),
      kneeR: mixVec(body.kneeR, [Math.sin(angle), 0.4, Math.cos(angle)], e),
      footTurnR: [mix(body.footTurnR[0], angle, e), -0.2 * e, -1.35 * e],
    };
  },
  backFist: (pose, aim, p, phase) => {
    const angle = spinAt(phase, SIDE_ON);
    const body = spun(pose, angle);
    const e = clamp(p * 1.3);
    return {
      ...body,
      head: spot(body, phase),
      hipsTurn: [body.hipsTurn[0] + 0.4 * e, body.hipsTurn[1], 0],
      spine: [-0.35 * e, body.spine[1] * (1 - e), 0],
      handR: mixVec(body.handR, sweep(short(aim.head, 0.1), angle - SIDE_ON), e),
      elbowR: mixVec(body.elbowR, [Math.sin(angle + 2.4), -0.5, Math.cos(angle + 2.4)], e),
    };
  },
  elbow: (pose, aim, p) => ({
    // A mão fecha perto do próprio ombro, e quem chega ao alvo é o cotovelo.
    handR: arc(pose.handR, [-0.4, 1.5, 0.2], [0.12, aim.head[1] - 0.06, Math.min(0.42, aim.head[2] - 0.3)], p),
    elbowR: mixVec(pose.elbowR, [-0.55, 0.35, 1], clamp(p * 2)),
    hips: [0, pose.hips[1] - 0.02 * p, pose.hips[2] + 0.2 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 0.75, p), pose.hipsTurn[1] + 0.08 * p, 0],
    spine: [mix(pose.spine[0], 0.45, p), pose.spine[1], 0.08 * p],
    footTurnR: [mix(pose.footTurnR[0], 0.1, p), mix(pose.footTurnR[1], 0.6, p), 0],
  }),
  throw: (pose, aim, p) => ({
    hips: [-0.06 * p, mix(pose.hips[1], 0.68, clamp(p)), pose.hips[2] + 0.24 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 1.1, clamp(p)), mix(pose.hipsTurn[1], 0.25, clamp(p)), 0],
    spine: [0.3 * p, pose.spine[1] + 0.25 * p, 0],
    head: [0.5 * p, 0.25 * p, 0],
    handL: mixVec(pose.handL, [aim.body[0] + 0.2, aim.body[1] + 0.02, aim.body[2]], clamp(p * 1.8)),
    handR: mixVec(pose.handR, [aim.head[0] - 0.02, aim.head[1] - 0.14, aim.head[2] + 0.04], clamp(p * 1.8)),
    footR: mixVec(pose.footR, [-0.14, 0.085, 0.3], clamp(p)),
    footTurnR: [mix(pose.footTurnR[0], 0.8, clamp(p)), 0, 0],
  }),
};

/** Joelhada por cima e pedalada por baixo: no chão, quem bate é a perna. */
export function groundKick(base: Pose, id: MoveId, p: number, { head, body }: { head: Vec; body: Vec }): Pose {
  const e = clamp(p, -0.3);
  if (id === 'upKick') {
    return {
      ...base,
      hips: [base.hips[0], base.hips[1] + 0.14 * e, base.hips[2] + 0.06 * e],
      footR: arc(base.footR, [-0.1, 0.5, -0.12], [head[0] - 0.03, head[1] - 0.2, head[2] - 0.14], clamp(e)),
      kneeR: mixVec(base.kneeR, [-0.5, 0.3, -1], clamp(e * 2)),
      footTurnR: [0, mix(base.footTurnR[1], -1.3, clamp(e)), 0],
    };
  }
  return {
    ...base,
    hips: [base.hips[0], base.hips[1] + 0.12 * Math.abs(e), base.hips[2] - 0.04 * e],
    footR: mixVec(base.footR, [-0.4, 0.3, e < 0 ? base.footR[2] - 0.5 : body[2] - 0.35], Math.abs(e)),
    kneeR: mixVec(base.kneeR, [-0.5, 0.1, 1], clamp(e * 2)),
  };
}
