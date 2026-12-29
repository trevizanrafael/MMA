import { useId, useState } from 'react';
import { formatGameDate } from '../../domain/calendar/gameDate';
import type { Career } from '../../domain/career/career';
import { includesFighter, type FightEvent } from '../../domain/events/event';
import { t } from '../../i18n/ptBR';
import { Chip } from '../../ui/Chip';
import { FightCard } from '../fightCard/FightCard';
import styles from './Events.module.css';

export function EventItem({ career, event, startsOpen }: { career: Career; event: FightEvent; startsOpen: boolean }) {
  const [isOpen, setIsOpen] = useState(startsOpen);
  const cardId = useId();
  const { bouts, tier } = event;
  // Antes do anúncio, o card tem no máximo a luta do jogador.
  const summary = bouts.length <= 1 ? t.events.toAnnounce : `${bouts.length} lutas`;
  return (
    <li className={`${styles.event} ${styles[tier]}`}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={isOpen}
        aria-controls={cardId}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={styles.eventName}>{event.name}</span>
        <span className={styles.chips}>
          {tier !== 'fightNight' && (
            <Chip tone={tier === 'historic' ? 'accent' : 'neutral'}>{t.events.tiers[tier]}</Chip>
          )}
          {bouts.some((bout) => includesFighter(bout, career.athleteId)) && (
            <Chip tone="warning">{event.isDone ? t.events.youFought : t.events.youFight}</Chip>
          )}
        </span>
        <span className={styles.eventInfo}>
          {formatGameDate(event.date)}, {summary.toLowerCase()}
        </span>
      </button>
      <div id={cardId} className={styles.content} hidden={!isOpen}>
        {isOpen && bouts.length > 0 && <FightCard career={career} event={event} />}
      </div>
    </li>
  );
}
