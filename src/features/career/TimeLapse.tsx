import { useEffect, useState } from 'react';
import { formatGameDate, type GameDate } from '../../domain/calendar/gameDate';
import { getFighter, type Career } from '../../domain/career/career';
import type { FightEvent } from '../../domain/events/event';
import { playSound } from '../../services/audio/arenaAudio';
import styles from './TimeLapse.module.css';

const STEP_MS = 260;
const LAST_STEP_MS = 700;
const MAX_STEPS = 9;

/** Eventos que rolaram entre as duas datas; só os últimos, para a passagem não cansar. */
export const eventsBetween = ({ events, gameDate }: Career, from: GameDate) =>
  events.filter(({ isDone, date }) => isDone && date > from && date <= gameDate).slice(-MAX_STEPS);

function headline(career: Career, { bouts }: FightEvent): string {
  const main = bouts[0];
  if (!main) return '';
  const red = getFighter(career, main.redId).name;
  const blue = getFighter(career, main.blueId).name;
  if (main.result === 'draw') return `${red} e ${blue} empataram`;
  if (main.result === 'nc') return `${red} contra ${blue} ficou sem resultado`;
  return main.result === 'red' ? `${red} venceu ${blue}` : `${blue} venceu ${red}`;
}

interface TimeLapseProps {
  career: Career;
  events: readonly FightEvent[];
  /** Precisa ser estável entre renderizações. */
  onEnd: () => void;
}

/** O calendário correndo. É só enfeite: não recebe foco nem bloqueia cliques. */
export function TimeLapse({ career, events, onEnd }: TimeLapseProps) {
  const [step, setStep] = useState(0);
  const event = events[step];

  useEffect(() => {
    if (!event) {
      onEnd();
      return;
    }
    playSound('move');
    const isLast = step === events.length - 1;
    const timer = window.setTimeout(() => setStep(step + 1), isLast ? LAST_STEP_MS : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [event, events.length, step, onEnd]);

  if (!event) return null;
  return (
    <div className={styles.lapse} aria-hidden="true">
      <div key={step} className={styles.day}>
        <p className={styles.date}>{formatGameDate(event.date)}</p>
        <p className={styles.event}>{event.name}</p>
        <p className={styles.result}>{headline(career, event)}</p>
      </div>
    </div>
  );
}
