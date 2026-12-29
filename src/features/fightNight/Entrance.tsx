import type { Side } from '../../domain/fight/story';
import { getDivision, orgNameOf } from '../../domain/career/career';
import { splitName } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './Entrance.module.css';
import type { Fight } from './fight';

function stakesOf({ bout }: Fight): string {
  if (bout.isTitleFight) return t.career.titleFight;
  return bout.isBmf ? t.career.bmfFight : `${bout.rounds} rounds`;
}

export function EventIntro({ fight }: { fight: Fight }) {
  const { career, bout } = fight;
  return (
    <div className={styles.intro}>
      <p className={styles.kicker}>{t.fight.tonight}</p>
      <p className={styles.event}>{bout.eventName}</p>
      <p className={styles.kicker}>
        {orgNameOf(career, bout.orgId)}, {getDivision(career, bout.orgId, bout.divisionId).name.toLowerCase()},{' '}
        {stakesOf(fight).toLowerCase()}
      </p>
    </div>
  );
}

export function Walkout({ fight, side }: { fight: Fight; side: Side }) {
  const fighter = fight[side];
  const { first, last } = splitName(fighter.name);
  return (
    <div className={`${styles.walkout} ${styles[side]}`}>
      <FighterPhoto id={fighter.id} className={styles.walker} mirrored={side === 'blue'} />
      <div className={styles.title}>
        <p className={styles.first}>{first}</p>
        <p className={styles.last}>{last}</p>
        {fighter.nickname && <p className={styles.nickname}>“{fighter.nickname}”</p>}
        <p className={styles.country}>
          {fighter.country ? `${fighter.country}, ` : ''}OVR {fighter.ovr}
        </p>
      </div>
    </div>
  );
}

export function FaceOff({ fight }: { fight: Fight }) {
  return (
    <div className={styles.faceOff}>
      {(['red', 'blue'] as const).map((side) => (
        <div key={side} className={`${styles.rival} ${styles[side]}`}>
          <FighterPhoto id={fight[side].id} className={styles.face} mirrored={side === 'blue'} />
          <p className={styles.last}>{splitName(fight[side].name).last}</p>
        </div>
      ))}
      <p className={styles.stakes}>{stakesOf(fight)}</p>
    </div>
  );
}
