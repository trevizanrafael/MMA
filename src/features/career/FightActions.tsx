import type { Career, CareerFighter } from '../../domain/career/career';
import { advanceDay, advanceToFight, advanceToFightWeek, advanceToNextEvent, isFightDay, isFightWeek } from '../../domain/career/engine';
import type { FightChoice } from '../../domain/fight/choice';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { OutcomeActions } from '../fights/OutcomeActions';
import type { UpdateCareer } from './CareerScreen';

interface FightActionsProps {
  career: Career;
  rounds: 3 | 5;
  red: CareerFighter;
  blue: CareerFighter;
  update: UpdateCareer;
  onResolve: (choice: FightChoice) => void;
}

export function FightActions({ career, rounds, red, blue, update, onResolve }: FightActionsProps) {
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
  return <OutcomeActions rounds={rounds} red={red} blue={blue} onResolve={onResolve} />;
}
