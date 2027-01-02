import { eventPath } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, type Career } from '../../domain/career/career';
import { includesFighter, type FightEvent } from '../../domain/events/event';
import { splitName } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { Chip } from '../../ui/Chip';
import { useSlot } from '../career/slotContext';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './EventPoster.module.css';

/** Cartaz do evento com a luta principal. Leva ao card completo. */
export function EventPoster({ career, event }: { career: Career; event: FightEvent }) {
  const slot = useSlot();
  const { bouts, tier } = event;
  const main = bouts[0];
  const isOwn = bouts.some((bout) => includesFighter(bout, career.athleteId));
  const nameOf = (id: string) => splitName(getFighter(career, id).name).last;
  return (
    <a href={eventPath(slot, event.id)} className={`${styles.poster} ${styles[tier]}`}>
      {main && (
        <span className={styles.faces}>
          {(['red', 'blue'] as const).map((side) => {
            const isLoser = (main.result === 'red' || main.result === 'blue') && main.result !== side;
            return (
              <span key={side} className={`${styles.face} ${styles[side]} ${isLoser ? styles.loser : ''}`}>
                <FighterPhoto id={side === 'red' ? main.redId : main.blueId} className={styles.photo} mirrored={side === 'blue'} />
              </span>
            );
          })}
        </span>
      )}
      <span className={styles.text}>
        <strong className={styles.name}>{event.name}</strong>
        {main && (
          <span className={styles.names}>
            {nameOf(main.redId)} x {nameOf(main.blueId)}
          </span>
        )}
        <span className={styles.info}>
          {formatGameDate(event.date)}
          {/* Antes do anúncio, o card tem no máximo a luta do jogador. */}
          {bouts.length > 1 ? `, ${bouts.length} lutas` : main && `, ${t.events.toAnnounce.toLowerCase()}`}
        </span>
        <span className={styles.chips}>
          {tier !== 'fightNight' && <Chip tone={tier === 'historic' ? 'accent' : 'neutral'}>{t.events.tiers[tier]}</Chip>}
          {isOwn && <Chip tone="warning">{event.isDone ? t.events.youFought : t.events.youFight}</Chip>}
        </span>
      </span>
    </a>
  );
}
