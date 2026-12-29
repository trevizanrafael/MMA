import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, type Career } from '../../domain/career/career';
import { tellFight } from '../../domain/fight/story';
import { formatPosition } from '../../i18n/format';
import { describeEnding } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { Chip } from '../../ui/Chip';
import { StatePanel } from '../../ui/StatePanel';
import styles from './Career.module.css';

/** Lutas da mais recente para a mais antiga. */
export function FightHistory({ career, limit }: { career: Career; limit?: number }) {
  if (career.history.length === 0) {
    return (
      <StatePanel kind="empty" title={t.career.noFights}>
        {t.career.noFightsText}
      </StatePanel>
    );
  }
  return (
    <ol>
      {career.history
        .toReversed()
        .slice(0, limit)
        .map((fight) => (
          <li key={fight.id} className={styles.item}>
            <time dateTime={fight.date} className={styles.date}>
              {formatGameDate(fight.date)}
            </time>
            <div>
              <p className={styles.itemTitle}>
                {t.career.outcomes[fight.outcome]} contra {getFighter(career, fight.opponentId).name}
              </p>
              <p className={styles.soft}>
                {fight.eventName && `${fight.eventName}. `}
                {describeEnding(tellFight(fight).ending)} ({t.career.origins[fight.origin].toLowerCase()}). Ranking: {formatPosition(fight.positionBefore)}
                {fight.positionAfter !== fight.positionBefore && ` para ${formatPosition(fight.positionAfter)}`}
              </p>
            </div>
            {fight.isBmf && <Chip tone="accent">BMF</Chip>}
            {fight.isTitleFight && <Chip tone="accent">Cinturão</Chip>}
          </li>
        ))}
    </ol>
  );
}
