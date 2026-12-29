import { useId, useState } from 'react';
import { creatorText as text } from '../../i18n/creator';
import { Button } from '../../ui/Button';
import styles from './Creator.module.css';

const MAX_SHOWN = 12;
const MAX_FREE = 60;
const plain = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

interface SearchPickerProps {
  label: string;
  options: readonly string[];
  value: string | null;
  onPick: (value: string | null) => void;
  /** Aceita um nome que não está na lista. */
  allowsFree?: boolean;
  isLoading?: boolean;
}

/** Quem começa com o texto vem antes de quem só contém. */
function search(options: readonly string[], query: string): string[] {
  const key = plain(query);
  if (!key) return [...options];
  const found = options.filter((option) => plain(option).includes(key));
  return [...found.filter((option) => plain(option).startsWith(key)), ...found.filter((option) => !plain(option).startsWith(key))];
}

/** Campo de busca com as opções em botões, que funcionam com setas, toque e controle. */
export function SearchPicker({ label, options, value, onPick, allowsFree = false, isLoading = false }: SearchPickerProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [hasMoved, setHasMoved] = useState(false);
  const pick = (next: string | null) => {
    setQuery('');
    setHasMoved(true);
    onPick(next);
  };

  if (value !== null) {
    return (
      <div className={styles.picked}>
        <p>
          <span>{label}</span> <strong>{value}</strong>
        </p>
        <button type="button" className={styles.change} autoFocus={hasMoved} aria-label={`${text.change} ${label.toLowerCase()}`} onClick={() => pick(null)}>
          {text.change}
        </button>
      </div>
    );
  }
  const found = search(options, query);
  const free = query.trim().slice(0, MAX_FREE);
  const isKnown = options.some((option) => plain(option) === plain(free));
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        autoComplete="off"
        autoFocus={hasMoved}
        value={query}
        aria-describedby={`${id}-hint`}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          const best = found[0] ?? (allowsFree && free.length > 1 ? free : undefined);
          if (free && best) pick(best);
        }}
      />
      <p id={`${id}-hint`} className={styles.hint}>
        {isLoading ? text.loading : found.length > MAX_SHOWN ? text.more : text.searchHint}
      </p>
      <ul className={styles.options} aria-label={label}>
        {found.slice(0, MAX_SHOWN).map((option) => (
          <li key={option}>
            <Button onClick={() => pick(option)}>{option}</Button>
          </li>
        ))}
        {allowsFree && free.length > 1 && !isKnown && (
          <li>
            <Button onClick={() => pick(free)}>Usar “{free}”</Button>
          </li>
        )}
      </ul>
    </div>
  );
}
