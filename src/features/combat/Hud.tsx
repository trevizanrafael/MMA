import { usePreferences } from '../../app/preferencesContext';
import { formatClock } from '../../i18n/narration';
import { combatText as text, moveNames, positionNames } from '../../i18n/combat';
import { splitName } from '../../i18n/format';
import { useInput } from '../../input/inputContext';
import { FighterPhoto } from '../photos/FighterPhoto';
import type { PlayedFight } from './CombatScreen';
import { isOutOfPlace, KEY_LABELS, moveFor, PAD_LABELS, SLOTS } from './controls';
import styles from './Hud.module.css';
import type { Callout, CornerStatus, Snapshot } from './snapshot';
import { SubmissionDuel } from './SubmissionDuel';

function Meter({ label, value, limit = 100, className = '' }: { label: string; value: number; limit?: number; className?: string | undefined }) {
  return (
    <div className={`${styles.meter} ${className}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      {limit < 100 && <i className={styles.limit} style={{ width: `${100 - limit}%` }} />}
      <b style={{ transform: `scaleX(${Math.max(0, value) / 100})` }} />
      <span style={{ transform: `scaleX(${Math.max(0, value) / 100})` }} data-low={value < 30 || undefined} />
    </div>
  );
}

function CornerPanel({ side, fight, status }: { side: 'red' | 'blue'; fight: PlayedFight; status: CornerStatus }) {
  return (
    <div className={`${styles.corner} ${styles[side]}`} data-rocked={status.isRocked || undefined}>
      <FighterPhoto id={fight[side].id} className={styles.photo} mirrored={side === 'blue'} />
      <div className={styles.bars}>
        <p className={styles.name}>{splitName(fight[side].name).last}</p>
        <Meter label={text.head} value={status.head} className={styles.head} />
        <div className={styles.small}>
          <Meter label={text.body} value={status.body} />
          <Meter label={text.legs} value={status.legs} />
        </div>
        <Meter label={text.stamina} value={status.stamina} limit={status.wind} className={styles.stamina} />
      </div>
    </div>
  );
}

interface HudProps {
  fight: PlayedFight;
  snapshot: Snapshot;
  callout: (Callout & { id: number }) | null;
  isFighting: boolean;
  onPause: () => void;
}

/** Placar por cima da luta: só o que muda a próxima decisão. Em pé, a cola dos comandos some depois do primeiro round. */
export function Hud({ fight, snapshot, callout, isFighting, onPause }: HudProps) {
  const { preferences } = usePreferences();
  const { device } = useInput();
  const { stance, position, submission } = snapshot;
  const isClinched = stance === 'holding' || stance === 'held';
  const where = submission ? null : position ? positionNames[position] : isClinched ? (snapshot.isFence ? text.onFence : text.clinch) : null;
  const labels = device === 'gamepad' ? PAD_LABELS : KEY_LABELS;
  return (
    <div className={styles.hud}>
      <div className={styles.top}>
        <CornerPanel side="red" fight={fight} status={snapshot.red} />
        <div className={styles.time}>
          <p className={styles.clock} role="timer">
            {formatClock(300 - Math.floor(snapshot.clock))}
          </p>
          <p>
            Round {snapshot.round} de {snapshot.rounds}
          </p>
          {isFighting && (
            <button type="button" className={styles.pause} onClick={onPause} tabIndex={-1}>
              {text.pause}
            </button>
          )}
        </div>
        <CornerPanel side="blue" fight={fight} status={snapshot.blue} />
      </div>
      <div className={styles.middle} role="status">
        {where && <p className={styles.position}>{where}</p>}
        {callout && (
          <p key={callout.id} className={`${styles.callout} ${callout.isBig ? styles.big : ''} ${callout.side ? styles[callout.side] : ''}`}>
            {callout.text}
          </p>
        )}
      </div>
      {submission && isFighting && <SubmissionDuel submission={submission} />}
      {isFighting && !submission && preferences.showPrompts && device !== 'pointer' && (snapshot.round === 1 || where) && (
        <ul className={styles.prompts}>
          {SLOTS.map((slot) => {
            const move = moveFor(stance, slot, snapshot.isShifted);
            if (!move || isOutOfPlace(move, position)) return null;
            return (
              <li key={slot}>
                <kbd>{labels[slot]}</kbd> {moveNames[move]}
              </li>
            );
          })}
          {stance === 'standing' && (
            <li data-held={snapshot.isShifted || undefined}>
              <kbd>{device === 'gamepad' ? 'LB' : 'Shift'}</kbd> {text.shiftShort}
            </li>
          )}
          <li>
            <kbd>{device === 'gamepad' ? 'RT' : 'Espaço'}</kbd> {text.block}
          </li>
        </ul>
      )}
    </div>
  );
}
