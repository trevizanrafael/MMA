import type { FightRecord } from './record.ts';

const RANKED_TOP = 92;
const UNRANKED = { base: 58, rateRange: 14, maxExperience: 20, experienceWeight: 0.2, cap: 75 };
/** Vitórias e derrotas "neutras" somadas ao cartel, para 3-0 não valer mais que 25-3. */
const PRIOR_FIGHTS = 3;

export interface Standing {
  /** 0 para o campeão, 1 em diante para ranqueados, null fora do ranking. */
  position: number | null;
  /** Desconto da organização em relação ao UFC. */
  orgOffset: number;
}

/**
 * OVR é um valor de jogo, não uma estatística real. Ranqueados partem da posição
 * (campeão 92, depois um ponto a menos por posição); os demais, do cartel, até 75.
 */
export function estimateOvr(record: FightRecord, { position, orgOffset }: Standing): number {
  if (position !== null) return RANKED_TOP - position - orgOffset;
  const fights = record.wins + record.losses + record.draws;
  const winRate = (record.wins + record.draws / 2 + PRIOR_FIGHTS) / (fights + PRIOR_FIGHTS * 2);
  const rateScore = Math.max(0, (winRate - 0.5) * 2) * UNRANKED.rateRange;
  const experience = Math.min(record.wins, UNRANKED.maxExperience) * UNRANKED.experienceWeight;
  return Math.min(UNRANKED.cap, Math.round(UNRANKED.base + rateScore + experience)) - orgOffset;
}
