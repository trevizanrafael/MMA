import type { Base } from '../athlete/profile.ts';
import type { FightResult } from '../career/career.ts';
import { COMMON_SUBMISSIONS, decisionTypeOf, ROUND_SECONDS, type DecisionType, type FixedEnding, type Scorecard, type Side, type Stoppage, type Submission } from './ending.ts';
import { createRandom, deriveSeed, pick, randomInt, type Random } from '../random/random.ts';

export { ROUND_SECONDS } from './ending.ts';
export type { Side } from './ending.ts';
export type Finish = 'ko' | 'tko' | 'submission';
export type BeatKind = 'punch' | 'kick' | 'takedown' | 'clinch' | 'knockdown' | 'attempt' | 'finish';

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
export type Ending =
  | { method: Finish | 'dq'; side: Side; round: number; second: number; submission: Submission | null }
  | { method: 'nc'; round: number; second: number }
  | { method: 'decision'; side: Side; type: DecisionType; cards: Scorecard[] }
  | { method: 'draw'; type: DecisionType; cards: Scorecard[] };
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

interface Stop {
  method: Stoppage;
  round: number;
  second: number;
  submission: Submission | null;
}

/** Luta que acaba antes do tempo. Num NC ninguém vence, e `side` só diz quem estava melhor. */
function stoppedStory(random: Random, side: Side, { method, round, second, submission }: Stop, base?: Base): FightStory {
  const rounds = Array.from({ length: round }, (_, index) => {
    const isLast = index + 1 === round;
    const winner = isLast || random() < 0.6 ? side : other(side);
    return createRound(random, index + 1, winner, isLast ? second : ROUND_SECONDS, base);
  });
  rounds.at(-1)?.beats.push({ second, side, kind: 'finish', variant: randomInt(random, 0, VARIANTS - 1) });
  return { rounds, ending: method === 'nc' ? { method, round, second } : { method, side, round, second, submission } };
}

function randomStop(random: Random, side: Side, scheduled: 3 | 5, base?: Base): Stop {
  const method = pick(random, base && side === 'red' ? STYLES[base].finishes : USUAL_FINISHES);
  const round = randomInt(random, 1, scheduled);
  const second = randomInt(random, 40, ROUND_SECONDS - 5);
  return { method, round, second, submission: null };
}

const loweredBy = ([red, blue]: Scorecard, side: Side): Scorecard => (side === 'red' ? [red - 1, blue] : [red, blue - 1]);

function decisionStory(random: Random, side: Side, scheduled: 3 | 5, base?: Base, fixed?: DecisionType): FightStory {
  const majority = (scheduled + 1) / 2;
  const won = fixed && fixed !== 'unanimous' ? majority : randomInt(random, majority, scheduled);
  const winners = shuffle(random, Array.from({ length: scheduled }, (_, i) => (i < won ? side : other(side))));
  const type = fixed ?? (won === majority && random() < SPLIT_CHANCE ? 'split' : 'unanimous');
  const card = scoreRounds(winners);
  // O juiz que diverge deu um dos rounds do vencedor para o outro lado ou, na majoritária, viu um 10 a 8.
  const swing = winners.indexOf(side);
  const dissent = scoreRounds(winners.map((winner, index) => (index === swing ? other(side) : winner)));
  const odd = { unanimous: card, split: dissent, majority: loweredBy(card, side) }[type];
  return {
    rounds: winners.map((winner, index) => createRound(random, index + 1, winner, ROUND_SECONDS, base)),
    ending: { method: 'decision', side, type, cards: [card, odd, card] },
  };
}

/** Empate: um lado leva a maioria dos rounds, e o outro compensa com um round de 10 a 8. */
function drawStory(random: Random, scheduled: 3 | 5, base?: Base, type: DecisionType = 'unanimous'): FightStory {
  const ahead = pick(random, ['red', 'blue'] as const);
  const majority = (scheduled + 1) / 2;
  const winners = shuffle(random, Array.from({ length: scheduled }, (_, i) => (i < majority ? ahead : other(ahead))));
  const clear = scoreRounds(winners);
  const even = loweredBy(clear, ahead);
  const opposite = loweredBy(even, ahead);
  const cards = { unanimous: [even, even, even], majority: [even, clear, even], split: [clear, even, opposite] }[type];
  const rounds = winners.map((winner, index) => createRound(random, index + 1, winner, ROUND_SECONDS, base));
  return { rounds, ending: { method: 'draw', type, cards } };
}

/** Decisão de uma luta jogada: as papeletas já existem, e cada round vai para quem o primeiro juiz viu melhor no total. */
function playedDecision(random: Random, side: Side | null, scheduled: 3 | 5, cards: Scorecard[], base?: Base): FightStory {
  const [red = 0, blue = 0] = cards[0] ?? [];
  const redRounds = Math.max(0, Math.min(scheduled, Math.round((scheduled + red - blue) / 2)));
  const winners = shuffle(random, Array.from({ length: scheduled }, (_, i): Side => (i < redRounds ? 'red' : 'blue')));
  const rounds = winners.map((winner, index) => createRound(random, index + 1, winner, ROUND_SECONDS, base));
  const type = decisionTypeOf(cards);
  return { rounds, ending: side ? { method: 'decision', side, type, cards } : { method: 'draw', type, cards } };
}

type Told = Pick<FightResult, 'seed' | 'outcome' | 'rounds'> & { base?: Base | undefined; ending?: FixedEnding | null };

/**
 * Conta como a luta aconteceu, a partir do resultado já decidido. Os lances não são gravados: a mesma
 * luta gera sempre a mesma história. O jogador é sempre o canto vermelho.
 */
export function tellFight({ seed, outcome, rounds, base, ending }: Told): FightStory {
  const random = createRandom(deriveSeed(seed, `story:${outcome}`));
  const side = outcome === 'win' ? 'red' : outcome === 'loss' ? 'blue' : null;
  if (ending && ending.method !== 'decision') return stoppedStory(random, side ?? pick(random, ['red', 'blue'] as const), ending, base);
  if (ending?.cards) return playedDecision(random, side, rounds, ending.cards, base);
  if (!side) return drawStory(random, rounds, base, ending?.type);
  if (ending) return decisionStory(random, side, rounds, base, ending.type);
  if (random() >= FINISH_CHANCE[rounds]) return decisionStory(random, side, rounds, base);
  const stop = randomStop(random, side, rounds, base);
  const story = stoppedStory(random, side, stop, base);
  if (story.ending.method === 'submission') story.ending.submission = pick(random, COMMON_SUBMISSIONS);
  return story;
}

/** Domínio de -1 (azul) a 1 (vermelho), somando o peso dos lances até aqui. */
export function momentum(beats: readonly Beat[]): number {
  const weight: Record<BeatKind, number> = { punch: 1, kick: 1, clinch: 0.6, takedown: 1.5, attempt: 1.5, knockdown: 3, finish: 9 };
  const total = beats.reduce((sum, { side, kind }) => sum * 0.8 + (side === 'red' ? 1 : -1) * weight[kind], 0);
  return Math.max(-1, Math.min(1, total / 5));
}
