import { useId } from 'react';
import styles from './ChoiceGroup.module.css';

interface ChoiceGroupProps<Value> {
  label: string;
  hint?: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** Botões com aria-pressed: funcionam igual com setas, toque e controle. */
export function ChoiceGroup<Value extends string | boolean>({
  label,
  hint,
  options,
  value,
  onChange,
}: ChoiceGroupProps<Value>) {
  const id = useId();
  return (
    <div className={styles.group} role="group" aria-labelledby={id} aria-describedby={hint ? `${id}-hint` : undefined}>
      <div>
        <h2 id={id} className={styles.label}>
          {label}
        </h2>
        {hint && (
          <p id={`${id}-hint`} className={styles.hint}>
            {hint}
          </p>
        )}
      </div>
      <div className={styles.options}>
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={option.value === value}
            className={styles.option}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
