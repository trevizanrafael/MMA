import { useCallback, useState } from 'react';
import type { Career } from '../../domain/career/career';
import { advanceDay, advanceToFight, advanceToFightWeek, advanceToNextEvent, isFightDay, isFightWeek, type FightChoice } from '../../domain/career/engine';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { UpdateCareer } from './CareerScreen';

const OUTCOMES = ['win', 'loss', 'draw'] as const;

interface FightActionsProps {
  career: Career;
  update: UpdateCareer;
  onResolve: (choice: FightChoice) => void;
}

export function FightActions({ career, update, onResolve }: FightActionsProps) {
  const [isChoosing, setIsChoosing] = useState(false);
  const close = useCallback(() => setIsChoosing(false), []);

  if (!isFightDay(career)) {
    const isClose = isFightWeek(career);
    return (
      <>
        <Button variant="primary" onClick={() => void update(isClose ? advanceToFight : advanceToFightWeek)}>
          {isClose ? t.career.advanceToFight : t.career.advanceToFightWeek}
        </Button>
        <Button onClick={() => void update(advanceToNextEvent)}>{t.career.advanceToEvent}</Button>
        <Button onClick={() => void update(advanceDay)}>{t.career.advanceDay}</Button>
      </>
    );
  }
  return (
    <>
      <Button variant="primary" onClick={() => onResolve({ origin: 'simulated' })}>
        {t.career.simulate}
      </Button>
      <Button onClick={() => setIsChoosing(true)}>{t.career.choose}</Button>
      {isChoosing && (
        <Modal
          title={t.career.choose}
          onClose={close}
          actions={OUTCOMES.map((outcome) => (
            <Button
              key={outcome}
              onClick={() => {
                close();
                onResolve({ origin: 'manual', outcome });
              }}
            >
              {t.career.outcomes[outcome]}
            </Button>
          ))}
        >
          {t.career.chooseText}
        </Modal>
      )}
    </>
  );
}
