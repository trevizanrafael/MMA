import type { Outcome } from '../fighter/record.ts';

/** O jogador deixa o simulador decidir ou escolhe o resultado. */
export type FightChoice = { origin: 'simulated' } | { origin: 'manual'; outcome: Outcome };
