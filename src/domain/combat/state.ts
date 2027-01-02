import type { Base } from '../athlete/profile.ts';
import type { FixedEnding, Scorecard, Side, Submission } from '../fight/ending.ts';
import type { MoveId, Part } from './moves.ts';

/** Atributos de 0 a 1 em volta de 0,5, derivados do OVR e da arte marcial de origem. */
export interface Skills {
  striking: number;
  power: number;
  wrestling: number;
  jiujitsu: number;
  chin: number;
  cardio: number;
  speed: number;
}

export interface Corner {
  skills: Skills;
  isSouthpaw: boolean;
  /** Ajuste da dificuldade: força dos golpes dados e resistência aos recebidos. 1 é neutro. */
  edge?: number;
}

export interface RoundStats {
  thrown: number;
  landed: number;
  damage: number;
  knockdowns: number;
  takedowns: number;
  control: number;
}

export interface Fighter extends Corner {
  x: number;
  z: number;
  /** Para onde olha, em radianos: 0 é +z. */
  facing: number;
  speedX: number;
  speedZ: number;
  move: { id: MoveId; time: number; hasLanded: boolean } | null;
  /** Golpe pedido durante outro; sai assim que der. */
  queued: MoveId | null;
  isBlocking: boolean;
  stamina: number;
  /** Teto da energia, que cai ao longo da luta. */
  wind: number;
  health: Record<Part, number>;
  /** Segundos grogue, e de recuperação depois de levar um golpe. */
  rocked: number;
  stun: number;
  /** Segundos de vantagem para contra-atacar depois de esquivar. */
  counter: number;
  /** Golpes seguidos recebidos no chão sem resposta. */
  unanswered: number;
  stats: RoundStats;
}

export type Position = 'guard' | 'half' | 'mount' | 'back';
export interface Ground {
  top: Side;
  position: Position;
  /** Segundos sem ação relevante; com muitos, o árbitro levanta os dois. */
  idle: number;
}

export interface Clinch {
  /** Quem manda na pegada. */
  holder: Side;
  /** O outro está com as costas na grade. */
  isFence: boolean;
  /** Segundos sem golpe nem avanço; com muitos, o árbitro separa. */
  idle: number;
  /** Quanto falta girar depois de uma inversão na grade, em radianos. */
  turn: number;
}

export type Direction = 'up' | 'right' | 'down' | 'left';
export interface SubmissionFight {
  attacker: Side;
  kind: Submission;
  /** 0 a 100: o aperto do atacante e a saída do defensor. */
  hold: number;
  escape: number;
  prompt: Direction;
  /** Segundos até a tecla mudar, e quem já respondeu a esta. */
  left: number;
  answered: Record<Side, boolean>;
}

export type CombatEvent =
  | { type: 'hit'; by: Side; move: MoveId; part: Part; damage: number; isBlocked: boolean; isHeavy: boolean }
  | { type: 'miss'; by: Side; move: MoveId }
  | { type: 'rocked' | 'knockdown' | 'stuffed' | 'takedown' | 'thrown' | 'standUp' | 'reversal' | 'clinched' | 'shrugged' | 'fenced' | 'turned' | 'broke' | 'passed' | 'escaped' | 'subStart'; by: Side }
  | { type: 'prompt'; by: Side; isRight: boolean }
  | { type: 'roundEnd' | 'refereeStand' | 'refereeBreak' }
  | { type: 'finish'; by: Side };

export interface Finish {
  /** null quando os juízes deram empate. */
  winner: Side | null;
  ending: FixedEnding;
}

export interface Combat {
  rounds: 3 | 5;
  round: number;
  /** Segundos de luta já passados no round, de 0 a 300. */
  clock: number;
  /** Quantos segundos de luta passam em um segundo real. */
  pace: number;
  red: Fighter;
  blue: Fighter;
  ground: Ground | null;
  clinch: Clinch | null;
  submission: SubmissionFight | null;
  isResting: boolean;
  cards: [Scorecard, Scorecard, Scorecard];
  /** Números de cada round encerrado. */
  history: Record<Side, RoundStats>[];
  finish: Finish | null;
}

/** O que um canto quer fazer neste instante. Vale para o jogador e para o computador. */
export interface Intent {
  /** Direção no tatame, com tamanho até 1. */
  x: number;
  z: number;
  isBlocking: boolean;
  move: MoveId | null;
  /** Resposta na disputa de finalização. */
  press: Direction | null;
}
export const IDLE: Intent = { x: 0, z: 0, isBlocking: false, move: null, press: null };

export const other = (side: Side): Side => (side === 'red' ? 'blue' : 'red');
export const distance = ({ red, blue }: Pick<Combat, 'red' | 'blue'>) => Math.hypot(red.x - blue.x, red.z - blue.z);
export const noStats = (): RoundStats => ({ thrown: 0, landed: 0, damage: 0, knockdowns: 0, takedowns: 0, control: 0 });

const LEANS: Record<Base, Partial<Skills>> = {
  boxing: { striking: 0.1, power: 0.05, speed: 0.06, wrestling: -0.08, jiujitsu: -0.1 },
  muayThai: { striking: 0.08, power: 0.1, wrestling: -0.07, jiujitsu: -0.07 },
  karate: { speed: 0.12, striking: 0.07, wrestling: -0.07, jiujitsu: -0.09 },
  capoeira: { speed: 0.1, power: 0.06, wrestling: -0.06, jiujitsu: -0.07 },
  bjj: { jiujitsu: 0.18, wrestling: 0.02, power: -0.07, striking: -0.07 },
  judo: { wrestling: 0.11, jiujitsu: 0.07, striking: -0.07 },
  wrestling: { wrestling: 0.17, cardio: 0.06, striking: -0.08 },
  sambo: { wrestling: 0.1, jiujitsu: 0.06, power: 0.05, speed: -0.06 },
};

/** O OVR define o nível, e a base só redistribui. Sem base conhecida, `quirks` dá o estilo. */
export function skillsFrom(ovr: number, base: Base | null, quirks: () => number): Skills {
  const level = Math.min(0.95, Math.max(0.1, 0.5 + (ovr - 75) * 0.016));
  const lean: Partial<Skills> = base ? LEANS[base] : {};
  const value = (key: keyof Skills) => Math.min(1, Math.max(0.05, level + (lean[key] ?? 0) + (quirks() - 0.5) * (base ? 0.06 : 0.2)));
  return {
    striking: value('striking'),
    power: value('power'),
    wrestling: value('wrestling'),
    jiujitsu: value('jiujitsu'),
    chin: value('chin'),
    cardio: value('cardio'),
    speed: value('speed'),
  };
}

const START = 1.5;
const fighterAt = (corner: Corner, side: Side): Fighter => ({
  ...corner,
  x: side === 'red' ? -START : START,
  z: 0,
  facing: side === 'red' ? Math.PI / 2 : -Math.PI / 2,
  speedX: 0,
  speedZ: 0,
  move: null,
  queued: null,
  isBlocking: false,
  stamina: 100,
  wind: 100,
  health: { head: 100, body: 100, legs: 100 },
  rocked: 0,
  stun: 0,
  counter: 0,
  unanswered: 0,
  stats: noStats(),
});

export function createCombat(red: Corner, blue: Corner, rounds: 3 | 5, roundSeconds: number): Combat {
  return {
    rounds,
    round: 1,
    clock: 0,
    pace: 300 / roundSeconds,
    red: fighterAt(red, 'red'),
    blue: fighterAt(blue, 'blue'),
    ground: null,
    clinch: null,
    submission: null,
    isResting: false,
    cards: [[0, 0], [0, 0], [0, 0]],
    history: [],
    finish: null,
  };
}

/** Volta aos cantos depois do intervalo, com parte do fôlego e da saúde. */
export function startRound(combat: Combat): void {
  combat.round += 1;
  combat.clock = 0;
  combat.isResting = false;
  for (const side of ['red', 'blue'] as const) {
    const old = combat[side];
    const fresh = fighterAt(old, side);
    const rest = 0.35 + old.skills.cardio * 0.4;
    combat[side] = {
      ...fresh,
      wind: old.wind,
      stamina: old.stamina + (old.wind - old.stamina) * rest,
      health: {
        head: Math.min(100, old.health.head + 14),
        body: Math.min(100, old.health.body + 10),
        legs: Math.min(100, old.health.legs + 6),
      },
    };
  }
}
