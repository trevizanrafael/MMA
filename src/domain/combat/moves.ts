export type Part = 'head' | 'body' | 'legs';
export type Limb = 'lead' | 'rear';

export type StandingMove =
  | 'jab' | 'cross' | 'hook' | 'uppercut' | 'bodyJab' | 'bodyHook'
  | 'lowKick' | 'bodyKick' | 'highKick' | 'knee' | 'takedown' | 'slip';
export type TopMove = 'gPunch' | 'gElbow' | 'gHammer' | 'pass' | 'topSub';
export type BottomMove = 'getUp' | 'sweep' | 'bottomSub';
export type MoveId = StandingMove | TopMove | BottomMove;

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
  gPunch: strike('punch', 'head', 0.2, 0.46, 9, 3.2, 3),
  gElbow: strike('punch', 'head', 0.28, 0.6, 9, 5.2, 4.5),
  gHammer: strike('punch', 'head', 0.4, 0.84, 9, 7.6, 7),
  pass: grapple(0.7, 1.3, 8),
  topSub: grapple(0.5, 0.9, 7),
  getUp: grapple(0.7, 1.4, 9),
  sweep: grapple(0.7, 1.4, 10),
  bottomSub: grapple(0.5, 0.9, 8),
};

const STANDING = new Set<MoveId>([
  'jab', 'cross', 'hook', 'uppercut', 'bodyJab', 'bodyHook', 'lowKick', 'bodyKick', 'highKick', 'knee', 'takedown', 'slip',
]);
const TOP = new Set<MoveId>(['gPunch', 'gElbow', 'gHammer', 'pass', 'topSub']);

export const isStanding = (move: MoveId) => STANDING.has(move);
export const isTop = (move: MoveId) => TOP.has(move);
export const isStrike = (move: MoveId) => MOVES[move].damage > 0;
/** Mão ou perna da frente; a outra é a de trás. */
export const limbOf = (move: MoveId): Limb => (['jab', 'hook', 'bodyJab', 'gElbow'].includes(move) ? 'lead' : 'rear');
