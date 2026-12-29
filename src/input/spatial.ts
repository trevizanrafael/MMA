import type { Direction } from './actions';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const OVERLAP_TOLERANCE = 4;
const SIDEWAYS_WEIGHT = 3;

const gapBetween = (startA: number, endA: number, startB: number, endB: number) =>
  Math.max(0, startB - endA, startA - endB);

function measure(from: Box, to: Box, direction: Direction) {
  switch (direction) {
    case 'up':
      return { ahead: from.top - to.bottom, aside: gapBetween(from.left, from.right, to.left, to.right) };
    case 'down':
      return { ahead: to.top - from.bottom, aside: gapBetween(from.left, from.right, to.left, to.right) };
    case 'left':
      return { ahead: from.left - to.right, aside: gapBetween(from.top, from.bottom, to.top, to.bottom) };
    case 'right':
      return { ahead: to.left - from.right, aside: gapBetween(from.top, from.bottom, to.top, to.bottom) };
  }
}

/** Índice do alvo mais próximo na direção pedida, ou -1 se não houver nenhum. */
export function pickNext(from: Box, targets: readonly Box[], direction: Direction): number {
  let best = -1;
  let bestScore = Infinity;
  targets.forEach((target, index) => {
    const { ahead, aside } = measure(from, target, direction);
    if (ahead < -OVERLAP_TOLERANCE) return;
    // Esquerda e direita só andam dentro da mesma linha.
    if (aside > 0 && (direction === 'left' || direction === 'right')) return;
    const score = Math.max(0, ahead) + aside * SIDEWAYS_WEIGHT;
    if (score < bestScore) {
      best = index;
      bestScore = score;
    }
  });
  return best;
}
