import { limbOf, MOVES, type MoveId } from '../../../domain/combat/moves';
import { clamp, mirror, mix, mixVec, smooth, type Pose, type Vec } from './pose';
import { CLINCHED, REACH } from './clinchPoses';
import { groundKick, SPECIAL } from './specialPoses';
import { arc, short, type Aim, type Shape } from './strikeShape';

const flip = ([x, y, z]: Vec): Vec => [-x, y, z];

/** 0 em guarda, um pouco negativo ao armar, 1 no contato e de volta a 0. */
function effort(time: number, hit: number, total: number): number {
  if (time < hit) {
    const t = time / hit;
    return t < 0.3 ? -0.16 * Math.sin((t / 0.3) * Math.PI) : ((t - 0.3) / 0.7) ** 1.7;
  }
  return 1 - smooth((time - hit - 0.045) / (total - hit - 0.045));
}
const straight = (hand: 'handL' | 'handR', yaw: number, part: 'head' | 'body'): Shape => (pose, aim, p) => ({
  [hand]: arc(pose[hand], mixVec(pose[hand], aim[part], 0.5), short(aim[part], 0.17), p),
  [hand === 'handL' ? 'elbowL' : 'elbowR']: hand === 'handL' ? [0.5, -0.9, 0] : [-0.6, -0.8, 0],
  hips: [pose.hips[0], pose.hips[1] - (part === 'body' ? 0.2 : 0.03) * p, pose.hips[2] + 0.13 * p],
  hipsTurn: [mix(pose.hipsTurn[0], yaw * 0.7, p), pose.hipsTurn[1] + 0.1 * p, 0],
  spine: [mix(pose.spine[0], yaw * 0.45, p), pose.spine[1] + 0.06 * p, 0],
  footTurnR: hand === 'handR' ? [mix(pose.footTurnR[0], -0.1, p), mix(pose.footTurnR[1], 0.6, p), 0] : pose.footTurnR,
});
const hook = (part: 'head' | 'body'): Shape => (pose, aim, p) => ({
  handL: arc(pose.handL, [0.62, aim[part][1] - 0.02, 0.3], short([aim[part][0] + 0.06, aim[part][1], aim[part][2]], 0.1), p),
  elbowL: [1, 0.15, -0.1],
  hips: [pose.hips[0], pose.hips[1] - (part === 'body' ? 0.18 : 0.04) * p, pose.hips[2] + 0.12 * p],
  hipsTurn: [mix(pose.hipsTurn[0], -1.05, p), pose.hipsTurn[1], 0],
  spine: [mix(pose.spine[0], -0.4, p), pose.spine[1], -0.12 * p],
  footTurnL: [mix(pose.footTurnL[0], -1, p), 0.5 * p, 0],
});
const roundhouse = (part: 'head' | 'body' | 'legs'): Shape => (pose, aim, p) => {
  const high = part === 'head' ? 1 : part === 'body' ? 0.6 : 0.15;
  return {
    footR: arc(pose.footR, [-0.72, 0.35 + high * 0.55, 0.12], short([aim[part][0] - 0.05, aim[part][1], aim[part][2]], 0.06), clamp(p, -0.3)),
    kneeR: mixVec(pose.kneeR, [-0.9, 0.5 + high * 0.4, 0.7], clamp(p * 2)),
    footTurnR: [mix(pose.footTurnR[0], 1.3, p), mix(0.1, 1.1, p), mix(0, -1.1 * (0.4 + high * 0.6), p)],
    footTurnL: [mix(pose.footTurnL[0], 1.5, p), 0.1 * p, 0],
    hips: [pose.hips[0] + 0.1 * p, pose.hips[1] + 0.05 * p, pose.hips[2] + 0.16 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 1.05, p), pose.hipsTurn[1] - 0.15 * p, -0.45 * high * p],
    spine: [mix(pose.spine[0], -0.3, p), pose.spine[1] - 0.1 * p, -0.35 * high * p],
    handR: mixVec(pose.handR, [-0.46, 1.0, -0.2], clamp(p)),
    handL: mixVec(pose.handL, [0.12, 1.46, 0.3], clamp(p)),
  };
};

const SHAPES: Partial<Record<MoveId, Shape>> = {
  ...SPECIAL,
  ...CLINCHED,
  clinch: REACH,
  jab: straight('handL', -1.15, 'head'),
  bodyJab: straight('handL', -1.1, 'body'),
  cross: straight('handR', 0.85, 'head'),
  hook: hook('head'),
  bodyHook: hook('body'),
  uppercut: (pose, aim, p) => ({
    handR: arc(pose.handR, [-0.2, 0.85, 0.35], [aim.head[0], aim.head[1] - 0.1, aim.head[2] - 0.13], p),
    elbowR: [-0.4, -1, 0.1],
    hips: [pose.hips[0], pose.hips[1] - 0.12 * Math.sin(clamp(p) * Math.PI), pose.hips[2] + 0.13 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 0.5, p), pose.hipsTurn[1] - 0.1 * p, 0],
    spine: [mix(0, 0.35, p), pose.spine[1] - 0.16 * p, 0],
  }),
  lowKick: roundhouse('legs'),
  bodyKick: roundhouse('body'),
  highKick: roundhouse('head'),
  knee: (pose, aim, p) => ({
    footR: arc(pose.footR, [-0.16, 0.3, -0.1], [-0.08, 0.62, 0.16], clamp(p)),
    kneeR: [-0.15, 0.7, 1],
    footTurnR: [0, 0.9 * p, 0],
    handL: mixVec(pose.handL, [aim.head[0] + 0.1, aim.head[1] - 0.02, aim.head[2] - 0.02], clamp(p * 1.4)),
    handR: mixVec(pose.handR, [aim.head[0] - 0.1, aim.head[1] - 0.02, aim.head[2] - 0.02], clamp(p * 1.4)),
    hips: [0, pose.hips[1] + 0.06 * p, pose.hips[2] + 0.2 * p],
    hipsTurn: [mix(pose.hipsTurn[0], 0.2, p), pose.hipsTurn[1] - 0.4 * p, 0],
    spine: [0, pose.spine[1] + 0.25 * p, 0],
  }),
  takedown: (pose, aim, p) => ({
    hips: [0, mix(pose.hips[1], 0.52, clamp(p * 1.3)), pose.hips[2] + 0.1 * p],
    hipsTurn: [mix(pose.hipsTurn[0], -0.1, p), mix(pose.hipsTurn[1], 0.75, clamp(p * 1.3)), 0],
    spine: [0, pose.spine[1] + 0.15 * p, 0],
    head: [0.1 * p, 0.3 * p, 0.2 * p],
    handL: mixVec(pose.handL, [aim.legs[0] + 0.16, 0.62, aim.legs[2]], clamp(p)),
    handR: mixVec(pose.handR, [aim.legs[0] - 0.16, 0.62, aim.legs[2]], clamp(p)),
    footL: mixVec(pose.footL, [0.12, 0.085, 0.42], clamp(p)),
    footR: mixVec(pose.footR, [-0.16, 0.14, -0.5], clamp(p)),
  }),
};

/** Aplica o golpe em andamento sobre a guarda. */
export function strikePose(base: Pose, id: MoveId, time: number, aim: Aim, isSouthpaw: boolean): Pose {
  const shape = SHAPES[id];
  if (!shape) return base;
  const { hit, total } = MOVES[id];
  const p = effort(time, hit, total);
  const phase = time < hit ? time / hit : 1 + (time - hit) / (total - hit);
  if (!isSouthpaw) return { ...base, ...shape(base, aim, p, phase) };
  const facing = mirror(base);
  return mirror({ ...facing, ...shape(facing, { head: flip(aim.head), body: flip(aim.body), legs: flip(aim.legs) }, p, phase) });
}

/** Golpe no chão: levanta a mão e desce no alvo, ou usa a perna. */
export function groundStrike(base: Pose, id: MoveId, time: number, aim: Aim): Pose {
  const { hit, total } = MOVES[id];
  if (MOVES[id].kind === 'kick') return groundKick(base, id, effort(time, hit, total), aim);
  const target = aim.head;
  const t = time / hit;
  const isLead = limbOf(id) === 'lead';
  const hand = isLead ? 'handL' : 'handR';
  const sign = isLead ? 1 : -1;
  const isBelow = id === 'bElbow';
  const lift = isBelow ? 0.5 : id === 'gHammer' ? 1.35 : 1.15;
  const raised: Vec = [(isBelow ? 0.42 : 0.3) * sign, lift, isBelow ? -0.4 : base.hips[2] + 0.15];
  // Por baixo, a mão passa rente ao próprio rosto e quem acerta é o cotovelo.
  const contact: Vec = isBelow ? [-0.16 * sign, target[1] - 0.24, target[2] - 0.2] : [target[0], target[1] + 0.1, target[2]];
  const spot = t < 0.55 ? mixVec(base[hand], raised, smooth(t / 0.55))
    : t < 1 ? mixVec(raised, contact, ((t - 0.55) / 0.45) ** 1.6)
      : mixVec(contact, base[hand], smooth((time - hit - 0.05) / (total - hit - 0.05)));
  const swing = t < 0.55 ? -smooth(t / 0.55) : t < 1 ? mix(-1, 1, (t - 0.55) / 0.45) : 1 - smooth((time - hit) / (total - hit));
  return {
    ...base,
    [hand]: spot,
    [isLead ? 'elbowL' : 'elbowR']: id === 'gElbow' || isBelow ? [sign, 0.9, 0.3] : [sign, 0.5, -0.4],
    spine: [base.spine[0] - sign * swing * 0.35, base.spine[1] + (isBelow ? Math.max(0, swing) * 0.95 : swing * 0.22), 0],
  };
}
