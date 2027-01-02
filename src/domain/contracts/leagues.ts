import { REGIONAL_ORG } from '../athlete/regionalLeague.ts';

interface League {
  /** Nível dentro do jogo, do 0 (regional) ao 3. Serve só para os requisitos. */
  level: number;
  /** Lutas de um contrato novo. Números do jogo, não de contratos reais. */
  fights: number;
  /** Vitórias no cartel para a liga prestar atenção. */
  minWins: number;
}

const LEAGUES: Record<string, League> = {
  [REGIONAL_ORG]: { level: 0, fights: 3, minWins: 0 },
  ksw: { level: 1, fights: 4, minWins: 4 },
  pfl: { level: 2, fights: 4, minWins: 6 },
  one: { level: 2, fights: 4, minWins: 6 },
  ufc: { level: 3, fights: 4, minWins: 8 },
};
const UNKNOWN: League = { level: 1, fights: 4, minWins: 4 };

export const leagueOf = (orgId: string): League => LEAGUES[orgId] ?? UNKNOWN;
/** Quem renova com o cinturão assina por mais tempo. */
export const CHAMPION_FIGHTS = 5;
/** Contrato de quem não tem nenhuma outra porta aberta. */
export const LAST_CHANCE_FIGHTS = 2;

interface Climb {
  /** Posição mínima na liga atual. */
  position: number;
  /** Quantos adversários bem colocados precisa ter vencido nela. */
  beaten: number;
  /** O que conta como bem colocado. */
  top: number;
}
const SAME_LEVEL: Climb = { position: 10, beaten: 1, top: 10 };
const CLIMBS: readonly Climb[] = [
  { position: 6, beaten: 1, top: 8 },
  { position: 4, beaten: 2, top: 6 },
  { position: 2, beaten: 3, top: 5 },
];

/** Quanto maior o salto de nível, mais a liga exige. Para baixo, só o cartel conta. */
export function climbBetween(fromOrgId: string, toOrgId: string): Climb | null {
  const gap = leagueOf(toOrgId).level - leagueOf(fromOrgId).level;
  if (gap < 0) return null;
  return gap === 0 ? SAME_LEVEL : (CLIMBS[gap - 1] ?? null);
}
