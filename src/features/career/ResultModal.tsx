import { getFighter, type Career, type FightResult } from '../../domain/career/career';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';

function describeRanking({ positionBefore, positionAfter, isTitleFight, outcome }: FightResult): string {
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

export function ResultModal({ career, fight, onClose }: { career: Career; fight: FightResult; onClose: () => void }) {
  return (
    <Modal
      title={`${t.career.outcomes[fight.outcome]} contra ${getFighter(career, fight.opponentId).name}`}
      onClose={onClose}
      actions={
        <Button variant="primary" onClick={onClose}>
          {t.career.continue}
        </Button>
      }
    >
      <p>{fight.eventName}</p>
      {fight.isBmf && (
        <p>{career.bmf.championId === career.athleteId ? 'O cinturão BMF é seu!' : 'O BMF ficou com o adversário.'}</p>
      )}
      <p>{describeRanking(fight)}</p>
    </Modal>
  );
}
