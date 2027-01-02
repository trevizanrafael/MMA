import type { Outcome } from '../fighter/record.ts';
import type { FixedEnding } from './ending.ts';

/** O jogador deixa o simulador decidir, escolhe o resultado ou luta ele mesmo. */
export type FightChoice =
  | { origin: 'simulated' }
  | { origin: 'manual'; outcome: Outcome; ending?: FixedEnding }
  | { origin: 'played'; outcome: Outcome; ending: FixedEnding };
