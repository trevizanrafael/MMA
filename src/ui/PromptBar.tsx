import { t } from '../i18n/ptBR';
import { useInput } from '../input/inputContext';
import styles from './PromptBar.module.css';

/** Posição do botão no losango do controle, sem depender de letra ou marca. */
function PadButton({ position }: { position: 'south' | 'east' }) {
  const dots = { north: [10, 4], west: [4, 10], east: [16, 10], south: [10, 16] } as const;
  return (
    <svg className={styles.pad} viewBox="0 0 20 20" aria-hidden="true">
      {Object.entries(dots).map(([name, [cx, cy]]) => (
        <circle key={name} cx={cx} cy={cy} r="3.4" className={name === position ? styles.lit : styles.dim} />
      ))}
    </svg>
  );
}

export function PromptBar({ canGoBack, hasTabs }: { canGoBack: boolean; hasTabs: boolean }) {
  const { device } = useInput();
  if (device === 'pointer') return null;
  const isPad = device === 'gamepad';
  return (
    <footer className={styles.bar} data-testid="prompts">
      <span>
        <kbd>{isPad ? 'D-pad' : t.prompts.arrows}</kbd> {t.prompts.navigate}
      </span>
      <span>
        {isPad ? <PadButton position="south" /> : <kbd>Enter</kbd>} {t.prompts.confirm}
      </span>
      {canGoBack && (
        <span>
          {isPad ? <PadButton position="east" /> : <kbd>Esc</kbd>} {t.prompts.back}
        </span>
      )}
      {hasTabs && (
        <span>
          <kbd>{isPad ? 'L1 R1' : 'Q E'}</kbd> {t.prompts.section}
        </span>
      )}
    </footer>
  );
}
