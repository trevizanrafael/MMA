import { expect, it } from 'vitest';
import { decisionTypeOf, isValidEnding, METHODS_FOR, outcomeOfCards, type FixedEnding } from './ending.ts';
import { tellFight } from './story.ts';

const OUTCOMES = ['win', 'loss', 'draw', 'nc'] as const;
const SEEDS = Array.from({ length: 60 }, (_, index) => index * 101 + 3);

it('a história conta exatamente o final escolhido', () => {
  for (const seed of SEEDS) {
    for (const outcome of OUTCOMES) {
      for (const method of METHODS_FOR[outcome]) {
        if (method === 'decision') {
          for (const type of ['unanimous', 'majority', 'split'] as const) {
            const { ending } = tellFight({ seed, outcome, rounds: 5, ending: { method, type, cards: null } });
            if (ending.method !== 'decision' && ending.method !== 'draw') throw new Error('não foi para os juízes');
            expect(outcomeOfCards(ending.cards)).toBe(outcome);
            expect(decisionTypeOf(ending.cards)).toBe(type);
            expect(ending.type).toBe(type);
          }
          continue;
        }
        const fixed: FixedEnding = { method, round: 2, second: 77, submission: method === 'submission' ? 'heelHook' : null };
        expect(isValidEnding(fixed, outcome, 3)).toBe(true);
        const { ending, rounds } = tellFight({ seed, outcome, rounds: 3, ending: fixed });
        expect(ending).toMatchObject({ method, round: 2, second: 77 });
        expect(rounds).toHaveLength(2);
        expect(rounds.at(-1)?.beats.every(({ second }) => second <= 77)).toBe(true);
        if (outcome !== 'nc') expect(ending).toMatchObject({ side: outcome === 'win' ? 'red' : 'blue' });
      }
    }
  }
});

it('recusa finais impossíveis', () => {
  const ko: FixedEnding = { method: 'ko', round: 1, second: 30, submission: null };
  expect(isValidEnding(ko, 'draw', 3)).toBe(false);
  expect(isValidEnding({ ...ko, round: 4 }, 'win', 3)).toBe(false);
  expect(isValidEnding({ ...ko, second: 301 }, 'win', 3)).toBe(false);
  expect(isValidEnding({ ...ko, submission: 'armbar' }, 'win', 3)).toBe(false);
  expect(isValidEnding({ method: 'submission', round: 1, second: 9, submission: null }, 'win', 3)).toBe(false);
  expect(isValidEnding({ method: 'decision', type: 'split', cards: [[29, 28], [29, 28], [29, 28]] }, 'win', 3)).toBe(false);
});
