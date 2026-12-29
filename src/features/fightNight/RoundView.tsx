import { momentum, type Side } from '../../domain/fight/story';
import { splitName } from '../../i18n/format';
import { formatClock, narrate } from '../../i18n/narration';
import { FighterPhoto } from '../photos/FighterPhoto';
import type { Fight } from './fight';
import styles from './RoundView.module.css';
import { isBig, type Scene } from './scenes';

type RoundScene = Extract<Scene, { type: 'bell' | 'beat' }>;

const SIDES = ['red', 'blue'] as const;

function actionOf(scene: RoundScene, side: Side): string | undefined {
  if (scene.type === 'bell') return undefined;
  if (scene.beat.side === side) return styles.attacks;
  if (isBig(scene.beat)) return styles.drops;
  return scene.beat.kind === 'takedown' ? styles.falls : styles.suffers;
}

export function RoundView({ scene, fight }: { scene: RoundScene; fight: Fight }) {
  const { story, result } = fight;
  const beat = scene.type === 'beat' ? scene.beat : null;
  const lead = momentum(scene.type === 'beat' ? scene.soFar : []);
  const lastName = (side: Side) => splitName(fight[side].name).last;
  // A chave reinicia as animações a cada lance.
  const moment = `${scene.round}-${beat?.second ?? 'bell'}`;
  return (
    <div className={styles.view}>
      <div className={styles.board}>
        <p className={styles.red}>{lastName('red')}</p>
        <p className={styles.clock}>
          <span>
            R{scene.round} de {result.rounds}
          </span>
          <strong>{formatClock(beat?.second ?? 0)}</strong>
        </p>
        <p className={styles.blue}>{lastName('blue')}</p>
        <div className={styles.momentum} aria-hidden="true">
          <span style={{ transform: `scaleX(${(lead + 1) / 2})` }} />
        </div>
      </div>
      <div key={moment} className={`${styles.cage} ${beat && isBig(beat) ? styles.shaken : ''}`}>
        {SIDES.map((side) => (
          <div key={side} className={`${styles.fighter} ${styles[side]} ${actionOf(scene, side) ?? ''}`}>
            <FighterPhoto id={fight[side].id} className={styles.photo} mirrored={side === 'blue'} />
          </div>
        ))}
        {beat && <span className={`${styles.impact} ${beat.side === 'red' ? styles.onBlue : styles.onRed}`} />}
        {!beat && <p className={styles.roundName}>Round {scene.round}</p>}
      </div>
      <p className={styles.narration} aria-live="polite">
        {beat && narrate(beat.kind, beat.variant, story.ending, lastName(beat.side), lastName(beat.side === 'red' ? 'blue' : 'red'))}
      </p>
    </div>
  );
}
