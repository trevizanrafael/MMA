import type { FightResult } from '../../domain/career/career';
import { formatPosition } from '../../i18n/format';

export function describeRanking({ positionBefore, positionAfter, isTitleFight, outcome }: FightResult): string {
  if (positionBefore !== 0 && positionAfter === 0) return 'O cinturão é seu!';
  if (positionBefore === 0 && positionAfter === 0) return 'Você continua com o cinturão.';
  if (positionBefore === 0) return `Você perdeu o cinturão e agora está em ${formatPosition(positionAfter)}.`;
  if (positionAfter < positionBefore) {
    return `Você subiu do ${formatPosition(positionBefore)} para o ${formatPosition(positionAfter)} lugar.`;
  }
  if (positionAfter > positionBefore) {
    return `Você caiu do ${formatPosition(positionBefore)} para o ${formatPosition(positionAfter)} lugar.`;
  }
  const stays = `Você continua em ${formatPosition(positionAfter)} no ranking novo.`;
  return isTitleFight && outcome !== 'win' ? `O cinturão não veio desta vez. ${stays}` : stays;
}
