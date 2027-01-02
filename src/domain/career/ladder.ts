import type { Outcome } from '../fighter/record.ts';
import type { Career, CareerDivision, Ladder, Position } from './career.ts';

export function positionOf({ championId, order }: Ladder, id: string): Position {
  if (championId === id) return 0;
  const index = order.indexOf(id);
  if (index < 0) throw new Error(`Atleta fora da divisão: ${id}`);
  return index + 1;
}

/** Categorias em que o atleta está, da melhor posição para a pior. Alguns lutam em duas. */
export function standingsOf(
  { divisions }: Pick<Career, 'divisions'>,
  id: string,
): { division: CareerDivision; position: Position }[] {
  return divisions
    .filter(({ ladder }) => ladder.championId === id || ladder.order.includes(id))
    .map((division) => ({ division, position: positionOf(division.ladder, id) }))
    .sort((a, b) => a.position - b.position);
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
 * - vencer alguém abaixo, empatar ou ficar sem resultado, não muda nada;
 * - o cinturão só troca de dono em disputa de título.
 */
export function applyResult(
  ladder: Ladder,
  athleteId: string,
  opponentId: string,
  outcome: Outcome,
  isTitleFight: boolean,
): Ladder {
  if (outcome === 'draw' || outcome === 'nc') return ladder;
  const [winnerId, loserId] = outcome === 'win' ? [athleteId, opponentId] : [opponentId, athleteId];
  if (isTitleFight) return takeTitle(ladder, winnerId);

  const winnerIndex = ladder.order.indexOf(winnerId);
  const loserIndex = ladder.order.indexOf(loserId);
  if (loserIndex < 0 || winnerIndex < 0 || winnerIndex < loserIndex) return ladder;
  const order = ladder.order.filter((id) => id !== winnerId);
  order.splice(loserIndex, 0, winnerId);
  return { ...ladder, order };
}
