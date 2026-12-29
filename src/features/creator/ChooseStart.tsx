import { newCareerPath, PATHS } from '../../app/routes';
import { creatorText as text } from '../../i18n/creator';
import type { Slot } from '../../services/storage/careerRepository';
import { Screen } from '../../ui/Screen';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './ChooseStart.module.css';

const POSTER_FIGHTER = 'ufc-charles-oliveira';

/** Os dois jeitos de começar, lado a lado como os cantos de uma luta. */
export function ChooseStart({ slot }: { slot: Slot }) {
  return (
    <Screen title={text.chooseTitle} backHref={PATHS.slots}>
      <div className={styles.corners}>
        <a className={`${styles.corner} ${styles.own}`} href={newCareerPath(slot, 'criar')}>
          <FighterPhoto id="" className={styles.photo} />
          <h2>{text.own.title}</h2>
          <p>{text.own.text}</p>
        </a>
        <a className={`${styles.corner} ${styles.real}`} href={newCareerPath(slot, 'real')}>
          <FighterPhoto id={POSTER_FIGHTER} className={styles.photo} mirrored />
          <h2>{text.real.title}</h2>
          <p>{text.real.text}</p>
        </a>
      </div>
    </Screen>
  );
}
