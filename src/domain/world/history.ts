import type { GameDate } from '../calendar/gameDate.ts';
import type { Outcome } from '../fighter/record.ts';

/** Uma luta real, de antes de a carreira começar. */
export interface RealFight {
  date: GameDate;
  outcome: Outcome | 'nc';
  opponent: string;
  /** Quando o adversário também está no jogo. */
  opponentId: string | null;
  /** Já em português, como "Finalização (mata-leão)". */
  method: string;
  event: string;
  round: number | null;
  time: string | null;
}

/** Id do atleta -> lutas da mais recente para a mais antiga. Nem todo atleta tem histórico na fonte. */
export type RealHistory = Readonly<Record<string, readonly RealFight[]>>;

export type WinMethod = 'knockout' | 'submission' | 'decision' | 'other';

/** Vitórias separadas pelo jeito como terminaram. */
export function countWins(fights: readonly RealFight[]): Record<WinMethod, number> {
  const counts = { knockout: 0, submission: 0, decision: 0, other: 0 };
  for (const { outcome, method } of fights) {
    if (outcome !== 'win') continue;
    if (method.startsWith('Nocaute')) counts.knockout += 1;
    else if (method.startsWith('Finalização')) counts.submission += 1;
    else if (method.startsWith('Decisão')) counts.decision += 1;
    else counts.other += 1;
  }
  return counts;
}
