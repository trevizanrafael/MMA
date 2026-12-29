import type { Outcome } from '../fighter/record.ts';
import type { Ladder, Position } from './career.ts';

export function positionOf({ championId, order }: Ladder, id: string): Position {
  if (championId === id) return 0;
  const index = order.indexOf(id);
  if (index < 0) throw new Error(`Atleta fora da divisão: ${id}`);
  return index + 1;
}

function takeTitle({ championId, order }: Ladder, winnerId: string): Ladder {
  if (championId === winnerId) return { championId, order };
  const others = order.filter((id) => id !== winnerId);
  // Quem perde o cinturão vira o primeiro da fila.
  return { championId: winnerId, order: championId ? [championId, ...others] : others };
}

/**
 * Regra de ranking:
 * - vencer alguém mais bem colocado toma a posição dele, e quem estava no meio desce uma;
 * - vencer alguém abaixo, ou empatar, não muda nada;
 * - o cinturão só troca de dono em disputa de título.
 */
export function applyResult(
  ladder: Ladder,
  athleteId: string,
  opponentId: string,
  outcome: Outcome,
  isTitleFight: boolean,
): Ladder {
  if (outcome === 'draw') return ladder;
  const [winnerId, loserId] = outcome === 'win' ? [athleteId, opponentId] : [opponentId, athleteId];
  if (isTitleFight) return takeTitle(ladder, winnerId);

  const winnerIndex = ladder.order.indexOf(winnerId);
  const loserIndex = ladder.order.indexOf(loserId);
  if (loserIndex < 0 || winnerIndex < 0 || winnerIndex < loserIndex) return ladder;
  const order = ladder.order.filter((id) => id !== winnerId);
  order.splice(loserIndex, 0, winnerId);
  return { ...ladder, order };
}
