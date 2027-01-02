import { useCallback, useState } from 'react';
import type { CareerFighter } from '../../domain/career/career';
import type { FightChoice } from '../../domain/fight/choice';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { ResultPicker } from './ResultPicker';

interface OutcomeActionsProps {
  rounds: 3 | 5;
  red: CareerFighter;
  blue: CareerFighter;
  onResolve: (choice: FightChoice) => void;
}

/** No dia da luta: simular ou escolher o resultado. */
export function OutcomeActions({ rounds, red, blue, onResolve }: OutcomeActionsProps) {
  const [isChoosing, setIsChoosing] = useState(false);
  const close = useCallback(() => setIsChoosing(false), []);
  return (
    <>
      <Button variant="primary" onClick={() => onResolve({ origin: 'simulated' })}>
        {t.career.simulate}
      </Button>
      <Button onClick={() => setIsChoosing(true)}>{t.career.choose}</Button>
      {isChoosing && (
        <ResultPicker
          rounds={rounds}
          red={red}
          blue={blue}
          onClose={close}
          onConfirm={(outcome, ending) => {
            close();
            onResolve({ origin: 'manual', outcome, ending });
          }}
        />
      )}
    </>
  );
}
