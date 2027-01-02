import type { Random } from '../random/random.ts';
import { decisionTypeOf, outcomeOfCards, type Scorecard } from '../fight/ending.ts';
import type { Combat, Finish, RoundStats } from './state.ts';

/** O que cada juiz valoriza um pouco mais: golpes, quedas ou controle. */
const TASTES = [
  { damage: 1, takedown: 7, control: 0.28 },
  { damage: 1.1, takedown: 5, control: 0.18 },
  { damage: 0.9, takedown: 9, control: 0.36 },
] as const;

const worth = (stats: RoundStats, taste: (typeof TASTES)[number]) =>
  stats.damage * taste.damage + stats.landed * 0.5 + stats.knockdowns * 16 + stats.takedowns * taste.takedown + stats.control * taste.control;

/** Nota do round: 10 a 9, e 10 a 8 em round atropelado. */
export function scoreRound(combat: Combat, random: Random): void {
  const { red, blue, cards } = combat;
  TASTES.forEach((taste, judge) => {
    const gap = worth(red.stats, taste) - worth(blue.stats, taste) + (random() - 0.5) * 6;
    const low = Math.abs(gap) > 62 ? 8 : 9;
    const card = cards[judge] ?? [0, 0];
    card[0] += gap >= 0 ? 10 : low;
    card[1] += gap >= 0 ? low : 10;
  });
  combat.history.push({ red: red.stats, blue: blue.stats });
}

/** Três notas somadas viram a decisão. */
export function decide(cards: Combat['cards']): Finish {
  const copy = cards.map(([red, blue]): Scorecard => [red, blue]);
  const winner = { win: 'red', loss: 'blue', draw: null, nc: null } as const;
  return {
    winner: winner[outcomeOfCards(copy)],
    ending: { method: 'decision', type: decisionTypeOf(copy), cards: copy },
  };
}
