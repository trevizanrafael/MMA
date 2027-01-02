import { expect, test } from 'vitest';
import type { Outcome } from '../fighter/record.ts';
import { momentum, ROUND_SECONDS, tellFight, type FightStory } from './story.ts';

const SEEDS = Array.from({ length: 400 }, (_, index) => index * 7919);
const stories = (outcome: Outcome, rounds: 3 | 5) => SEEDS.map((seed) => tellFight({ seed, outcome, rounds }));
const cardWinner = ([red, blue]: [number, number]) => (red === blue ? null : red > blue ? 'red' : 'blue');

function checkBeats({ rounds }: FightStory) {
  for (const { beats } of rounds) {
    const seconds = beats.map(({ second }) => second);
    expect(seconds).toEqual([...seconds].sort((a, b) => a - b));
    expect(Math.max(...seconds)).toBeLessThanOrEqual(ROUND_SECONDS);
  }
}

test.each([3, 5] as const)('a história sempre combina com o resultado em %i rounds', (rounds) => {
  for (const [outcome, winner] of [['win', 'red'], ['loss', 'blue']] as const) {
    const methods = new Set<string>();
    for (const story of stories(outcome, rounds)) {
      const { ending } = story;
      methods.add(ending.method);
      checkBeats(story);
      if (ending.method === 'draw' || ending.method === 'nc') throw new Error('vitória ficou sem vencedor');
      expect(ending.side).toBe(winner);
      if (ending.method === 'decision') {
        expect(story.rounds).toHaveLength(rounds);
        const votes = ending.cards.filter((card) => cardWinner(card) === winner).length;
        expect(votes).toBe(ending.type === 'split' ? 2 : 3);
      } else {
        expect(story.rounds).toHaveLength(ending.round);
        expect(story.rounds.at(-1)?.beats.at(-1)).toMatchObject({ kind: 'finish', side: winner, second: ending.second });
        expect(ending.submission !== null).toBe(ending.method === 'submission');
      }
    }
    expect([...methods].sort()).toEqual(['decision', 'ko', 'submission', 'tko']);
  }
});

test.each([3, 5] as const)('empate em %i rounds tem papeletas iguais', (rounds) => {
  for (const story of stories('draw', rounds)) {
    if (story.ending.method !== 'draw') throw new Error('empate teve vencedor');
    expect(story.rounds).toHaveLength(rounds);
    expect(story.ending.cards.map(cardWinner)).toEqual([null, null, null]);
  }
});

test('a mesma luta conta sempre a mesma história', () => {
  const fight = { seed: 42, outcome: 'win', rounds: 5 } as const;
  expect(tellFight(fight)).toEqual(tellFight(fight));
});

test('o domínio pende para quem acerta e nunca passa do limite', () => {
  const beat = { second: 1, kind: 'knockdown', variant: 0 } as const;
  expect(momentum([])).toBe(0);
  expect(momentum([{ ...beat, side: 'red' }])).toBeGreaterThan(0);
  expect(momentum(Array.from({ length: 9 }, () => ({ ...beat, side: 'blue' as const })))).toBe(-1);
});
