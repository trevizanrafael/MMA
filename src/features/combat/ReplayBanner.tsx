import { combatText as text } from '../../i18n/combat';
import { useActionHandler } from '../../input/inputContext';
import { Button } from '../../ui/Button';
import styles from './ReplayBanner.module.css';

/** Faixas de cinema em volta da repetição do golpe final. */
export function ReplayBanner({ onSkip }: { onSkip: () => void }) {
  useActionHandler('back', onSkip);
  return (
    <div className={styles.replay}>
      <p>{text.replay}</p>
      <div data-nav-main="">
        <Button onClick={onSkip}>{text.skip}</Button>
      </div>
    </div>
  );
}
