import { useCallback, useState } from 'react';
import type { FightChoice } from '../../domain/fight/choice';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';

const OUTCOMES = ['win', 'loss', 'draw'] as const;

/** No dia da luta: simular ou escolher o resultado. */
export function OutcomeActions({ onResolve }: { onResolve: (choice: FightChoice) => void }) {
  const [isChoosing, setIsChoosing] = useState(false);
  const close = useCallback(() => setIsChoosing(false), []);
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
