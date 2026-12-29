import { useCallback, useState } from 'react';
import type { Career } from '../../domain/career/career';
import { resolveFight, type FightChoice } from '../../domain/career/engine';
import type { Slot } from '../../services/storage/careerRepository';
import type { UpdateCareer } from './CareerScreen';
import styles from './Career.module.css';
import { OwnEvent } from '../fightCard/OwnEvent';
import { LastEvent } from '../events/LastEvent';
import { FightActions } from './FightActions';
import { FightPoster } from './FightPoster';
import { NearbyRanking } from './NearbyRanking';
import { RecordPanel } from './RecordPanel';
import { ResultModal } from './ResultModal';

export function OverviewTab({ career, slot, update }: { career: Career; slot: Slot; update: UpdateCareer }) {
  const [showsResult, setShowsResult] = useState(false);
  const closeResult = useCallback(() => setShowsResult(false), []);
  const lastFight = career.history.at(-1);

  const resolve = async (choice: FightChoice) => {
    const fightId = career.nextFight.id;
    if (await update((current) => resolveFight(current, fightId, choice))) setShowsResult(true);
  };

  return (
    <div className={styles.stack}>
      <FightPoster career={career}>
        <FightActions career={career} update={update} onResolve={(choice) => void resolve(choice)} />
      </FightPoster>
      <OwnEvent career={career} />
      <div className={styles.columns}>
        <div className={styles.stack}>
          <LastEvent career={career} slot={slot} />
          <RecordPanel career={career} />
        </div>
        <NearbyRanking career={career} />
      </div>
      {showsResult && lastFight && <ResultModal career={career} fight={lastFight} onClose={closeResult} />}
    </div>
  );
}
