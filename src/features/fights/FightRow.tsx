import type { ReactNode } from 'react';
import { fightPath } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, type Career } from '../../domain/career/career';
import { outcomeFor, storyOf, type CareerFight } from '../../domain/career/fights';
import type { Side } from '../../domain/fight/story';
import { describeEnding } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { Chip } from '../../ui/Chip';
import { useSlot } from '../career/slotContext';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './FightRow.module.css';

interface FightRowProps {
  career: Career;
  fight: CareerFight;
  /** De quem é a lista: fica sempre à esquerda. */
  viewerId: string;
  children?: ReactNode;
}

/** Uma luta com os dois atletas lado a lado; leva à página dela. */
export function FightRow({ career, fight, viewerId, children }: FightRowProps) {
  const slot = useSlot();
  const own: Side = fight.redId === viewerId ? 'red' : 'blue';
  const rival: Side = own === 'red' ? 'blue' : 'red';
  const rivalId = own === 'red' ? fight.blueId : fight.redId;
  const outcome = outcomeFor(fight, viewerId);
  const story = storyOf(career, fight);
  return (
    <a href={fightPath(slot, fight)} className={`${styles.row} ${outcome ? styles[outcome] : ''}`}>
      <span className={`${styles.face} ${styles[own]} ${outcome === 'loss' ? styles.beaten : ''}`}>
        <FighterPhoto id={viewerId} className={styles.photo} />
      </span>
      <span className={styles.text}>
        <strong className={styles.title}>
          {outcome ? <span className={styles.outcome}>{t.career.outcomes[outcome]} contra </span> : 'Contra '}
          {getFighter(career, rivalId).name}
        </strong>
        {story && <span>{describeEnding(story.ending)}</span>}
        <span className={styles.soft}>
          {[formatGameDate(fight.date), fight.eventName].filter(Boolean).join(', ')}
        </span>
        {children && <span className={styles.soft}>{children}</span>}
        {(fight.isTitleFight || fight.isBmf) && (
          <span>
            <Chip tone="accent">{fight.isTitleFight ? 'Cinturão' : 'BMF'}</Chip>
          </span>
        )}
      </span>
      <span className={`${styles.face} ${styles[rival]} ${outcome === 'win' ? styles.beaten : ''}`}>
        <FighterPhoto id={rivalId} className={styles.photo} mirrored />
      </span>
    </a>
  );
}
