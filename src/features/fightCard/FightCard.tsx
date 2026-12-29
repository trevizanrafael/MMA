import type { Career } from '../../domain/career/career';
import { splitCard, type Bout, type FightEvent } from '../../domain/events/event';
import { t } from '../../i18n/ptBR';
import { BoutRow } from './BoutRow';
import styles from './FightCard.module.css';

interface SectionProps {
  career: Career;
  event: FightEvent;
  title: string;
  bouts: readonly Bout[];
  isMain: boolean;
}

function CardSection({ career, event, title, bouts, isMain }: SectionProps) {
  return (
    <section>
      <h3 className={styles.heading}>{title}</h3>
      <ol>
        {bouts.map((bout, index) => (
          <BoutRow
            key={bout.redId}
            career={career}
            orgId={event.orgId}
            bout={bout}
            billing={isMain ? t.card.billing[index] : undefined}
          />
        ))}
      </ol>
    </section>
  );
}

/** Card completo, da luta principal à primeira preliminar. */
export function FightCard({ career, event }: { career: Career; event: FightEvent }) {
  const { main, prelims } = splitCard(event.bouts);
  return (
    <div className={styles.container}>
      <div className={`${styles.card} ${prelims.length > 0 ? styles.split : ''}`}>
        <CardSection career={career} event={event} title={t.card.main} bouts={main} isMain />
        {prelims.length > 0 && (
          <CardSection career={career} event={event} title={t.card.prelims} bouts={prelims} isMain={false} />
        )}
      </div>
    </div>
  );
}
