import type { Base } from '../athlete/profile.ts';
import type { FightResult } from '../career/career.ts';
import { createRandom, deriveSeed, pick, randomInt, type Random } from '../random/random.ts';

export const ROUND_SECONDS = 300;
export type Side = 'red' | 'blue';
export type Finish = 'ko' | 'tko' | 'submission';
export type BeatKind = 'punch' | 'kick' | 'takedown' | 'clinch' | 'knockdown' | 'attempt' | 'finish';
export const SUBMISSIONS = ['rearNaked', 'guillotine', 'armbar', 'triangle', 'kimura'] as const;
export type Submission = (typeof SUBMISSIONS)[number];

/** Um lance da luta; `variant` escolhe a frase da narração. */
export interface Beat {
  second: number;
  side: Side;
  kind: BeatKind;
  variant: number;
}
export interface Round {
  number: number;
  beats: Beat[];
  /** Quem levou o round. */
  winner: Side;
}
export type Scorecard = [red: number, blue: number];
export type Ending =
  | { method: Finish; side: Side; round: number; second: number; submission: Submission | null }
  | { method: 'decision'; side: Side; type: 'unanimous' | 'split'; cards: Scorecard[] }
  | { method: 'draw'; cards: Scorecard[] };
export interface FightStory {
  rounds: Round[];
  ending: Ending;
}

const FINISH_CHANCE = { 3: 0.52, 5: 0.6 } as const;
const SPLIT_CHANCE = 0.3;
const BEATS_PER_ROUND = [4, 6] as const;
const VARIANTS = 12;
/** Quanto o vencedor do round domina os lances dele. */
const DOMINANCE = 0.72;
const KNOCKDOWN_CHANCE = 0.12;

type Move = Exclude<BeatKind, 'knockdown' | 'finish'>;
const USUAL_MOVES: readonly Move[] = ['punch', 'punch', 'kick', 'takedown', 'clinch', 'attempt'];
const USUAL_FINISHES: readonly Finish[] = ['ko', 'tko', 'tko', 'submission'];
const STRIKER: readonly Finish[] = ['ko', 'ko', 'tko', 'tko', 'tko', 'submission'];
const GRAPPLER: readonly Finish[] = ['tko', 'submission', 'submission', 'submission'];
/** O que o atleta do jogador mais tenta, e como costuma acabar as lutas, conforme a base dele. */
const STYLES: Record<Base, { moves: readonly Move[]; finishes: readonly Finish[] }> = {
  boxing: { moves: ['punch', 'punch', 'punch', 'punch', 'clinch', 'kick'], finishes: STRIKER },
  muayThai: { moves: ['kick', 'kick', 'clinch', 'clinch', 'punch', 'punch'], finishes: STRIKER },
  karate: { moves: ['kick', 'kick', 'kick', 'punch', 'punch', 'takedown'], finishes: STRIKER },
  capoeira: { moves: ['kick', 'kick', 'kick', 'kick', 'punch', 'takedown'], finishes: STRIKER },
  bjj: { moves: ['attempt', 'attempt', 'attempt', 'takedown', 'takedown', 'punch'], finishes: GRAPPLER },
  judo: { moves: ['takedown', 'takedown', 'takedown', 'clinch', 'attempt', 'punch'], finishes: GRAPPLER },
  sambo: { moves: ['takedown', 'takedown', 'attempt', 'attempt', 'punch', 'kick'], finishes: GRAPPLER },
  wrestling: { moves: ['takedown', 'takedown', 'takedown', 'clinch', 'clinch', 'punch'], finishes: ['tko', 'tko', 'tko', 'submission'] },
};

const other = (side: Side): Side => (side === 'red' ? 'blue' : 'red');

function shuffle<T>(random: Random, items: T[]): T[] {
  for (let last = items.length - 1; last > 0; last--) {
    const index = randomInt(random, 0, last);
    [items[last], items[index]] = [items[index] as T, items[last] as T];
  }
  return items;
}

function createRound(random: Random, number: number, winner: Side, lastSecond: number, base?: Base): Round {
  const count = randomInt(random, ...BEATS_PER_ROUND);
  const beats = Array.from({ length: count }, (_, index): Beat => {
    const slot = lastSecond / (count + 1);
    const side = random() < DOMINANCE ? winner : other(winner);
    const isKnockdown = side === winner && random() < KNOCKDOWN_CHANCE;
    return {
      second: Math.round(slot * (index + 0.4 + random() * 0.5)),
      side,
      kind: isKnockdown ? 'knockdown' : pick(random, base && side === 'red' ? STYLES[base].moves : USUAL_MOVES),
      variant: randomInt(random, 0, VARIANTS - 1),
    };
  });
  return { number, beats, winner };
}

const scoreRounds = (winners: readonly Side[]): Scorecard => [
  winners.reduce((sum, side) => sum + (side === 'red' ? 10 : 9), 0),
  winners.reduce((sum, side) => sum + (side === 'blue' ? 10 : 9), 0),
];

function finishStory(random: Random, side: Side, scheduled: 3 | 5, base?: Base): FightStory {
  const method = pick(random, base && side === 'red' ? STYLES[base].finishes : USUAL_FINISHES);
  const round = randomInt(random, 1, scheduled);
  const second = randomInt(random, 40, ROUND_SECONDS - 5);
  const rounds = Array.from({ length: round }, (_, index) => {
    const isLast = index + 1 === round;
    const winner = isLast || random() < 0.6 ? side : other(side);
    return createRound(random, index + 1, winner, isLast ? second : ROUND_SECONDS, base);
  });
  rounds.at(-1)?.beats.push({ second, side, kind: 'finish', variant: randomInt(random, 0, VARIANTS - 1) });
  const submission = method === 'submission' ? pick(random, SUBMISSIONS) : null;
  return { rounds, ending: { method, side, round, second, submission } };
}

function decisionStory(random: Random, side: Side, scheduled: 3 | 5, base?: Base): FightStory {
  const majority = (scheduled + 1) / 2;
  const won = randomInt(random, majority, scheduled);
  const winners = shuffle(random, Array.from({ length: scheduled }, (_, i) => (i < won ? side : other(side))));
  const isSplit = won === majority && random() < SPLIT_CHANCE;
  const card = scoreRounds(winners);
  // O juiz que diverge deu um dos rounds do vencedor para o outro lado.
  const swing = winners.indexOf(side);
  const dissent = scoreRounds(winners.map((winner, index) => (index === swing ? other(side) : winner)));
  return {
    rounds: winners.map((winner, index) => createRound(random, index + 1, winner, ROUND_SECONDS, base)),
    ending: {
      method: 'decision',
      side,
      type: isSplit ? 'split' : 'unanimous',
      cards: isSplit ? [card, dissent, card] : [card, card, card],
    },
  };
}

/** Empate: um lado leva a maioria dos rounds, e o outro compensa com um round de 10 a 8. */
function drawStory(random: Random, scheduled: 3 | 5, base?: Base): FightStory {
  const ahead = pick(random, ['red', 'blue'] as const);
  const majority = (scheduled + 1) / 2;
  const winners = shuffle(random, Array.from({ length: scheduled }, (_, i) => (i < majority ? ahead : other(ahead))));
  const [red, blue] = scoreRounds(winners);
  const card: Scorecard = ahead === 'red' ? [red - 1, blue] : [red, blue - 1];
  const rounds = winners.map((winner, index) => createRound(random, index + 1, winner, ROUND_SECONDS, base));
  return { rounds, ending: { method: 'draw', cards: [card, card, card] } };
}

type Told = Pick<FightResult, 'seed' | 'outcome' | 'rounds'> & { base?: Base | undefined };

/**
 * Conta como a luta aconteceu, a partir do resultado já decidido. Nada disso é gravado: a mesma
 * luta gera sempre a mesma história. O jogador é sempre o canto vermelho.
 */
export function tellFight({ seed, outcome, rounds, base }: Told): FightStory {
  const random = createRandom(deriveSeed(seed, `story:${outcome}`));
  if (outcome === 'draw') return drawStory(random, rounds, base);
  const side = outcome === 'win' ? 'red' : 'blue';
  return random() < FINISH_CHANCE[rounds] ? finishStory(random, side, rounds, base) : decisionStory(random, side, rounds, base);
}

/** Domínio de -1 (azul) a 1 (vermelho), somando o peso dos lances até aqui. */
export function momentum(beats: readonly Beat[]): number {
  const weight: Record<BeatKind, number> = { punch: 1, kick: 1, clinch: 0.6, takedown: 1.5, attempt: 1.5, knockdown: 3, finish: 9 };
  const total = beats.reduce((sum, { side, kind }) => sum * 0.8 + (side === 'red' ? 1 : -1) * weight[kind], 0);
  return Math.max(-1, Math.min(1, total / 5));
}
