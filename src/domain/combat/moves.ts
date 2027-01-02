export type Part = 'head' | 'body' | 'legs';
export type Limb = 'lead' | 'rear';

export type StandingMove =
  | 'jab' | 'cross' | 'hook' | 'uppercut' | 'bodyJab' | 'bodyHook'
  | 'lowKick' | 'bodyKick' | 'highKick' | 'knee' | 'takedown' | 'slip'
  | 'frontKick' | 'spinKick' | 'wheelKick' | 'backFist' | 'elbow' | 'clinch';
export type ClinchMove = 'cPunch' | 'cElbow' | 'cKnee' | 'cHeadKnee' | 'drive' | 'throw' | 'turn' | 'breakOff';
export type TopMove = 'gPunch' | 'gElbow' | 'gHammer' | 'gKnee' | 'pass' | 'topSub' | 'backOut';
export type BottomMove = 'getUp' | 'sweep' | 'bottomSub' | 'bElbow' | 'upKick';
export type MoveId = StandingMove | ClinchMove | TopMove | BottomMove;

export interface Move {
  /** Segundos até o contato e até poder agir de novo. */
  hit: number;
  total: number;
  /** Distância máxima entre os lutadores, em metros. */
  reach: number;
  damage: number;
  stamina: number;
  part: Part;
  kind: 'punch' | 'kick' | 'grapple' | 'move';
}

const strike = (kind: 'punch' | 'kick', part: Part, hit: number, total: number, reach: number, damage: number, stamina: number): Move => ({
  kind, part, hit, total, reach, damage, stamina,
});
const grapple = (hit: number, total: number, stamina: number, reach = 0): Move => ({
  kind: 'grapple', part: 'body', hit, total, reach, damage: 0, stamina,
});

export const MOVES: Record<MoveId, Move> = {
  jab: strike('punch', 'head', 0.15, 0.34, 1.22, 2.6, 2.2),
  cross: strike('punch', 'head', 0.22, 0.48, 1.25, 5.6, 4),
  hook: strike('punch', 'head', 0.26, 0.54, 1.02, 7, 5),
  uppercut: strike('punch', 'head', 0.28, 0.58, 0.92, 7.8, 5.5),
  bodyJab: strike('punch', 'body', 0.18, 0.4, 1.15, 3, 2.6),
  bodyHook: strike('punch', 'body', 0.28, 0.56, 1.0, 6.8, 5),
  lowKick: strike('kick', 'legs', 0.3, 0.62, 1.4, 7, 5),
  bodyKick: strike('kick', 'body', 0.36, 0.76, 1.42, 9, 7.5),
  highKick: strike('kick', 'head', 0.42, 0.92, 1.42, 15, 10),
  knee: strike('kick', 'body', 0.28, 0.62, 0.85, 8.5, 6),
  takedown: grapple(0.42, 1.05, 11, 1.5),
  slip: { kind: 'move', part: 'head', hit: 0, total: 0.42, reach: 0, damage: 0, stamina: 3 },
  frontKick: strike('kick', 'body', 0.3, 0.68, 1.55, 5, 5),
  spinKick: strike('kick', 'body', 0.5, 1.05, 1.5, 14, 11),
  wheelKick: strike('kick', 'head', 0.54, 1.15, 1.48, 19, 13),
  backFist: strike('punch', 'head', 0.44, 0.92, 1.2, 10.5, 8),
  elbow: strike('punch', 'head', 0.22, 0.5, 0.86, 8.8, 5.5),
  clinch: grapple(0.22, 0.68, 5, 1.08),
  cPunch: strike('punch', 'head', 0.14, 0.38, 9, 2.6, 2.4),
  cElbow: strike('punch', 'head', 0.22, 0.52, 9, 6, 4.6),
  cKnee: strike('kick', 'body', 0.26, 0.6, 9, 6.6, 5),
  cHeadKnee: strike('kick', 'head', 0.36, 0.84, 9, 11, 8.5),
  drive: grapple(0.1, 1.1, 5),
  throw: grapple(0.45, 1.1, 12, 1),
  turn: grapple(0.3, 0.7, 6),
  breakOff: grapple(0.24, 0.55, 4),
  gPunch: strike('punch', 'head', 0.2, 0.46, 9, 3.2, 3),
  gElbow: strike('punch', 'head', 0.28, 0.6, 9, 5.2, 4.5),
  gHammer: strike('punch', 'head', 0.4, 0.84, 9, 7.6, 7),
  gKnee: strike('kick', 'body', 0.34, 0.74, 9, 6, 5),
  bElbow: strike('punch', 'head', 0.26, 0.6, 9, 2.8, 3.5),
  upKick: strike('kick', 'head', 0.36, 0.9, 9, 7, 7),
  backOut: grapple(0.5, 0.8, 3),
  pass: grapple(0.7, 1.3, 8),
  topSub: grapple(0.5, 0.9, 7),
  getUp: grapple(0.7, 1.4, 9),
  sweep: grapple(0.7, 1.4, 10),
  bottomSub: grapple(0.5, 0.9, 8),
};

const STANDING = new Set<MoveId>([
  'jab', 'cross', 'hook', 'uppercut', 'bodyJab', 'bodyHook', 'lowKick', 'bodyKick', 'highKick', 'knee', 'takedown', 'slip',
  'frontKick', 'spinKick', 'wheelKick', 'backFist', 'elbow', 'clinch',
]);
const TOP = new Set<MoveId>(['gPunch', 'gElbow', 'gHammer', 'gKnee', 'pass', 'topSub', 'backOut']);
/** Golpes que dão as costas ao adversário: fortes, lentos e perigosos de errar. */
const SPINS = new Set<MoveId>(['spinKick', 'wheelKick', 'backFist']);

export const isStanding = (move: MoveId) => STANDING.has(move);
export const isTop = (move: MoveId) => TOP.has(move);
export const isSpin = (move: MoveId) => SPINS.has(move);
export const isStrike = (move: MoveId) => MOVES[move].damage > 0;
/** Mão ou perna da frente; a outra é a de trás. */
export const limbOf = (move: MoveId): Limb => (['jab', 'hook', 'bodyJab', 'gElbow'].includes(move) ? 'lead' : 'rear');
