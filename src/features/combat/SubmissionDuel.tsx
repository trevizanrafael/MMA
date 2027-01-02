import type { Direction, SubmissionFight } from '../../domain/combat/state';
import { combatText as text } from '../../i18n/combat';
import { SUBMISSION_NAMES } from '../../i18n/narration';
import styles from './SubmissionDuel.module.css';

const TURNS: Record<Direction, number> = { up: 0, right: 90, down: 180, left: 270 };

/** Disputa de finalização: quem acerta a seta primeiro aperta ou escapa. */
export function SubmissionDuel({ submission }: { submission: SubmissionFight }) {
  const isAttacking = submission.attacker === 'red';
  return (
    <div className={styles.duel}>
      <p className={styles.name}>{SUBMISSION_NAMES[submission.kind]}</p>
      <div className={styles.row}>
        <div className={styles.bar} data-mine={isAttacking || undefined}>
          <span style={{ transform: `scaleX(${submission.hold / 100})` }} />
          <em>{text.hold}</em>
        </div>
        <svg
          key={`${submission.prompt}`}
          className={styles.arrow}
          data-done={submission.answered.red || undefined}
          viewBox="0 0 48 48"
          role="img"
          aria-label={submission.prompt}
          style={{ rotate: `${TURNS[submission.prompt]}deg` }}
        >
          <path d="M24 5 43 26H31v17H17V26H5z" />
        </svg>
        <div className={styles.bar} data-mine={!isAttacking || undefined}>
          <span style={{ transform: `scaleX(${submission.escape / 100})` }} />
          <em>{text.escape}</em>
        </div>
      </div>
      <p className={styles.order}>{isAttacking ? text.attack : text.defend}</p>
    </div>
  );
}
