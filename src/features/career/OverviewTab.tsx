import { useCallback, useMemo, useState } from 'react';
import { useStillness } from '../../app/useStillness';
import { getFighter, type Career } from '../../domain/career/career';
import { findFight } from '../../domain/career/fights';
import { isFightWeek, resolveFight } from '../../domain/career/engine';
import type { FightChoice } from '../../domain/fight/choice';
import type { FightEvent } from '../../domain/events/event';
import type { Slot } from '../../services/storage/careerRepository';
import { OwnEvent } from '../fightCard/OwnEvent';
import { FightNight } from '../fightNight/FightNight';
import type { UpdateCareer } from './CareerScreen';
import styles from './Career.module.css';
import { FightActions } from './FightActions';
import { FightStage } from './FightStage';
import { Negotiation } from '../contracts/Negotiation';
import { HubTiles } from './HubTiles';
import { eventsBetween, TimeLapse } from './TimeLapse';

export function OverviewTab({ career, slot, update }: { career: Career; slot: Slot; update: UpdateCareer }) {
  const isStill = useStillness();
  const [showsFight, setShowsFight] = useState(false);
  const [passing, setPassing] = useState<FightEvent[]>([]);
  const closeFight = useCallback(() => setShowsFight(false), []);
  const endPassing = useCallback(() => setPassing([]), []);
  const lastDate = career.history.at(-1)?.date;
  const lastFight = useMemo(
    () => (lastDate ? findFight(career, lastDate, career.athleteId) : undefined),
    [career, lastDate],
  );

  const advance: UpdateCareer = async (change) => {
    let passed: FightEvent[] = [];
    const isSaved = await update((current) => {
      const next = change(current);
      passed = eventsBetween(next, current.gameDate);
      return next;
    });
    if (isSaved && !isStill) setPassing(passed);
    return isSaved;
  };

  const resolve = async (choice: FightChoice) => {
    const fightId = career.nextFight?.id ?? '';
    if (await update((current) => resolveFight(current, fightId, choice))) setShowsFight(true);
  };

  const { nextFight } = career;
  return (
    <>
      {nextFight ? (
        <FightStage career={career} nextFight={nextFight}>
          <FightActions
            career={career}
            rounds={nextFight.rounds}
            red={getFighter(career, career.athleteId)}
            blue={getFighter(career, nextFight.opponentId)}
            update={advance}
            onResolve={(choice) => void resolve(choice)}
          />
        </FightStage>
      ) : (
        <Negotiation career={career} update={update} />
      )}
      {isFightWeek(career) ? (
        <div className={styles.ownEvent}>
          <OwnEvent career={career} />
        </div>
      ) : (
        <HubTiles career={career} slot={slot} />
      )}
      {passing.length > 0 && <TimeLapse career={career} events={passing} onEnd={endPassing} />}
      {showsFight && lastFight && <FightNight career={career} bout={lastFight} onClose={closeFight} />}
    </>
  );
}
