import { fightPath } from '../../app/routes';
import { getDivision, getFighter, RANKED_LIMIT, totalRecord, type Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { hasBelt, includesFighter, type Bout, type FightEvent } from '../../domain/events/event';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { useSlot } from '../career/slotContext';
import { FighterLink } from '../fighter/FighterLink';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './FightCard.module.css';

interface BoutRowProps {
  career: Career;
  event: FightEvent;
  bout: Bout;
  /** "Luta principal" e "Coprincipal" ganham rótulo e destaque. */
  billing?: string | undefined;
}

function Side({ career, event, bout, side }: Omit<BoutRowProps, 'billing'> & { side: 'red' | 'blue' }) {
  const id = side === 'red' ? bout.redId : bout.blueId;
  const fighter = getFighter(career, id);
  // A posição muda na segunda, e o atleta pode até trocar de liga: depois da luta, ela não aparece.
  const position = bout.result === null ? positionOf(getDivision(career, event.orgId, bout.divisionId).ladder, id) : null;
  const rank = position !== null && position <= RANKED_LIMIT ? `${formatPosition(position)}, ` : '';
  const isLoser = (bout.result === 'red' || bout.result === 'blue') && bout.result !== side;
  return (
    <FighterLink id={id} className={`${styles.side} ${styles[side]} ${isLoser ? styles.loser : ''}`}>
      <FighterPhoto id={id} className={styles.photo} mirrored={side === 'blue'} />
      <span className={styles.info}>
        <span className={styles.name}>{fighter.name}</span>
        <span className={styles.detail}>
          {bout.result === side ? <strong className={styles.won}>{t.card.won}</strong> : null}
          {bout.result === null && `${rank}${formatRecord(totalRecord(fighter))}`}
        </span>
      </span>
    </FighterLink>
  );
}

function stakesOf({ isTitleFight, isBmf, rounds }: Bout): string {
  if (isTitleFight) return t.card.title;
  if (isBmf) return t.card.bmf;
  return rounds === 5 ? t.card.fiveRounds : '';
}

export function BoutRow({ career, event, bout, billing }: BoutRowProps) {
  const slot = useSlot();
  const division = getDivision(career, event.orgId, bout.divisionId).name;
  const stakes = stakesOf(bout);
  const classes = [
    styles.bout,
    billing && styles.billed,
    includesFighter(bout, career.athleteId) && styles.own,
  ].filter(Boolean);
  return (
    <li className={classes.join(' ')}>
      <p className={styles.label}>
        {billing && <strong>{billing}</strong>}
        <span>{division}</span>
        {stakes && <span className={hasBelt(bout) ? styles.belt : undefined}>{stakes}</span>}
      </p>
      <Side career={career} event={event} bout={bout} side="red" />
      <a
        className={styles.versus}
        href={fightPath(slot, { date: event.date, redId: bout.redId })}
        aria-label={`${t.card.open}: ${getFighter(career, bout.redId).name} contra ${getFighter(career, bout.blueId).name}`}
      >
        {(bout.result === 'draw' || bout.result === 'nc') && <span>{t.career.outcomes[bout.result]}</span>}
        {bout.result === null ? t.card.preview : t.card.open}
      </a>
      <Side career={career} event={event} bout={bout} side="blue" />
    </li>
  );
}
