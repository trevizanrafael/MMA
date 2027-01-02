import { useCallback, useMemo, useState } from 'react';
import { eventPath } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { getDivision, getFighter, type Career } from '../../domain/career/career';
import { findFight, storyOf } from '../../domain/career/fights';
import { winProbability } from '../../domain/career/odds';
import { describeEnding } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { StatePanel } from '../../ui/StatePanel';
import { useSlot } from '../career/slotContext';
import { FightNight } from '../fightNight/FightNight';
import { Belt } from '../orgs/Belt';
import { compare } from './compare';
import { FightReport } from './FightReport';
import { Stage, TaleOfTheTape } from './Stage';
import styles from './Stage.module.css';

/** Qualquer luta da carreira: o confronto antes dela ou, depois, como foi, com a chance de assistir. */
export function FightPage({ career, date, redId }: { career: Career; date: string; redId: string }) {
  const slot = useSlot();
  const [isWatching, setIsWatching] = useState(false);
  const stopWatching = useCallback(() => setIsWatching(false), []);
  const bout = useMemo(() => findFight(career, date, redId), [career, date, redId]);
  if (!bout) return <StatePanel kind="empty" title={t.fightPage.missing} />;

  const story = storyOf(career, bout);
  const division = getDivision(career, bout.orgId, bout.divisionId);
  const red = getFighter(career, bout.redId);
  const blue = getFighter(career, bout.blueId);
  const isDecided = bout.result === 'red' || bout.result === 'blue';
  const belt = bout.isTitleFight ? t.career.titleFight : bout.isBmf && t.career.bmfFight;
  return (
    <>
      <Stage titleId="fight-title" red={red} blue={blue} loser={isDecided ? (bout.result === 'red' ? 'blue' : 'red') : undefined}>
        <p className={styles.countdown}>
          {bout.eventId ? <a href={eventPath(slot, bout.eventId)}>{bout.eventName}</a> : bout.eventName}
        </p>
        <h2 id="fight-title" className={styles.event}>
          {story ? (isDecided ? `Vitória de ${bout.result === 'red' ? red.name : blue.name}` : t.career.outcomes[bout.result === 'nc' ? 'nc' : 'draw']) : t.fightPage.upcoming}
        </h2>
        {story && <p className={styles.method}>{describeEnding(story.ending)}</p>}
        {belt && <Belt orgId={bout.orgId} isBmf={bout.isBmf} className={styles.plate} />}
        {belt && <p className={styles.belt}>{belt}</p>}
        <p className={styles.terms}>
          {formatGameDate(bout.date)}, {division.name.toLowerCase()}, {bout.rounds} rounds
        </p>
        {story ? (
          <div className={styles.actions} data-nav-main="">
            <Button variant="primary" onClick={() => setIsWatching(true)}>
              {t.fightPage.watch}
            </Button>
          </div>
        ) : (
          <TaleOfTheTape red={red} blue={blue} rows={compare(red, blue, division, winProbability(red.ovr, blue.ovr))} />
        )}
      </Stage>
      {story && <FightReport story={story} red={red} blue={blue} />}
      {isWatching && <FightNight career={career} bout={bout} onClose={stopWatching} />}
    </>
  );
}
