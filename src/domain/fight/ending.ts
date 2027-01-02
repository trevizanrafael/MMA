import type { Outcome } from '../fighter/record.ts';

export const ROUND_SECONDS = 300;
export type Side = 'red' | 'blue';
/** Os cinco primeiros são os que o simulador sorteia; os outros, só escolhendo ou jogando. */
export const SUBMISSIONS = [
  'rearNaked',
  'guillotine',
  'armbar',
  'triangle',
  'kimura',
  'americana',
  'armTriangle',
  'heelHook',
  'kneebar',
] as const;
export type Submission = (typeof SUBMISSIONS)[number];
export const COMMON_SUBMISSIONS = SUBMISSIONS.slice(0, 5);

export const STOPPAGES = ['ko', 'tko', 'submission', 'dq', 'nc'] as const;
export type Stoppage = (typeof STOPPAGES)[number];
export const DECISIONS = ['unanimous', 'majority', 'split'] as const;
export type DecisionType = (typeof DECISIONS)[number];
export type Scorecard = [red: number, blue: number];

/** Como a luta acabou, quando foi escolhido ou jogado. Fica gravado no save. */
export type FixedEnding =
  | { method: Stoppage; round: number; second: number; submission: Submission | null }
  | { method: 'decision'; type: DecisionType; /** Só nas lutas jogadas. */ cards: Scorecard[] | null };

/** Métodos que combinam com cada resultado. */
export const METHODS_FOR: Record<Outcome, readonly FixedEnding['method'][]> = {
  win: ['ko', 'tko', 'submission', 'decision', 'dq'],
  loss: ['ko', 'tko', 'submission', 'decision', 'dq'],
  draw: ['decision'],
  nc: ['nc'],
};

const votesOf = (cards: readonly Scorecard[]) => ({
  red: cards.filter(([red, blue]) => red > blue).length,
  blue: cards.filter(([red, blue]) => blue > red).length,
});

/** Papeletas de três juízes para o tipo de decisão. */
export function decisionTypeOf(cards: readonly Scorecard[]): DecisionType {
  const { red, blue } = votesOf(cards);
  const even = cards.length - red - blue;
  if (red === cards.length || blue === cards.length || even === cards.length) return 'unanimous';
  return red > 0 && blue > 0 ? 'split' : 'majority';
}

export function outcomeOfCards(cards: readonly Scorecard[]): Outcome {
  const { red, blue } = votesOf(cards);
  const needed = Math.floor(cards.length / 2) + 1;
  if (red >= needed) return 'win';
  return blue >= needed ? 'loss' : 'draw';
}

/** Confere se o final é possível para o resultado e para a duração da luta. */
export function isValidEnding(ending: FixedEnding, outcome: Outcome, rounds: number): boolean {
  if (!METHODS_FOR[outcome].includes(ending.method)) return false;
  if (ending.method === 'decision') {
    return ending.cards === null || (outcomeOfCards(ending.cards) === outcome && decisionTypeOf(ending.cards) === ending.type);
  }
  const { round, second, submission, method } = ending;
  return (
    Number.isInteger(round) &&
    round >= 1 &&
    round <= rounds &&
    Number.isInteger(second) &&
    second >= 1 &&
    second <= ROUND_SECONDS &&
    (submission !== null) === (method === 'submission')
  );
}
