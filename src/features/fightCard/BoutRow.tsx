import { getDivision, getFighter, RANKED_LIMIT, totalRecord, type Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { hasBelt, includesFighter, type Bout } from '../../domain/events/event';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './FightCard.module.css';

interface BoutRowProps {
  career: Career;
  orgId: string;
  bout: Bout;
  /** "Luta principal" e "Coprincipal" ganham rótulo e destaque. */
  billing?: string | undefined;
}

function Side({ career, orgId, bout, side }: Omit<BoutRowProps, 'billing'> & { side: 'red' | 'blue' }) {
  const id = side === 'red' ? bout.redId : bout.blueId;
  const fighter = getFighter(career, id);
  const position = positionOf(getDivision(career, orgId, bout.divisionId).ladder, id);
  // A posição muda na segunda: depois da luta, só o cartel continua sendo o daquela noite.
  const rank = bout.result === null && position <= RANKED_LIMIT ? `${formatPosition(position)}, ` : '';
  const isLoser = bout.result !== null && bout.result !== 'draw' && bout.result !== side;
  return (
    <div className={`${styles.side} ${styles[side]} ${isLoser ? styles.loser : ''}`}>
      <FighterPhoto id={id} className={styles.photo} mirrored={side === 'blue'} />
      <div className={styles.info}>
        <p className={styles.name}>{fighter.name}</p>
        <p className={styles.detail}>
          {bout.result === side ? <strong className={styles.won}>{t.card.won}</strong> : null}
          {bout.result === null && `${rank}${formatRecord(totalRecord(fighter))}`}
        </p>
      </div>
    </div>
  );
}

function stakesOf({ isTitleFight, isBmf, rounds }: Bout): string {
  if (isTitleFight) return t.card.title;
  if (isBmf) return t.card.bmf;
  return rounds === 5 ? t.card.fiveRounds : '';
}

export function BoutRow({ career, orgId, bout, billing }: BoutRowProps) {
  const division = getDivision(career, orgId, bout.divisionId).name;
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
      <Side career={career} orgId={orgId} bout={bout} side="red" />
      <span className={styles.versus}>{bout.result === 'draw' ? t.career.outcomes.draw : 'x'}</span>
      <Side career={career} orgId={orgId} bout={bout} side="blue" />
    </li>
  );
}
