import type { Outcome } from '../fighter/record.ts';

export const MAX_OVR = 97;
const MIN_OVR = 40;
/** A partir daqui o atleta já é de elite, e cada vitória ensina menos. */
const ELITE = 85;
const CLOSE = 5;
const UPSET = 8;

/**
 * OVR do atleta do jogador depois da luta. Vencer alguém bem melhor vale 3 pontos; do mesmo
 * nível, 2; bem pior, 1. Na elite, um a menos. Perder custa 1, ou 2 para alguém bem pior, e
 * nada para alguém bem melhor. Empate e NC não mudam.
 */
export function ovrAfterFight(ovr: number, opponentOvr: number, outcome: Outcome): number {
  const gap = opponentOvr - ovr;
  if (outcome === 'draw' || outcome === 'nc') return ovr;
  if (outcome === 'loss') return Math.max(MIN_OVR, ovr - (gap >= UPSET ? 0 : gap <= -UPSET ? 2 : 1));
  const gain = (gap >= CLOSE ? 3 : gap >= -CLOSE ? 2 : 1) - (ovr >= ELITE ? 1 : 0);
  return Math.min(Math.max(MAX_OVR, ovr), ovr + gain);
}
