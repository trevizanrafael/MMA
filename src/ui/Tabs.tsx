import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react';
import { useActionHandler } from '../input/inputContext';
import styles from './Tabs.module.css';

interface TabsProps<Id extends string> {
  label: string;
  tabs: readonly { id: Id; label: string }[];
  active: Id;
  onChange: (id: Id) => void;
  children: ReactNode;
}

export function Tabs<Id extends string>({ label, tabs, active, onChange, children }: TabsProps<Id>) {
  const baseId = useId();
  const activeRef = useRef<HTMLButtonElement>(null);

  const step = useCallback(
    (offset: 1 | -1) => {
      const index = tabs.findIndex((tab) => tab.id === active);
      const next = tabs[(index + offset + tabs.length) % tabs.length];
      if (next) onChange(next.id);
    },
    [tabs, active, onChange],
  );
  useActionHandler('section', step);

  // Em telas estreitas a lista rola de lado: mantém a aba ativa visível.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [active]);

  return (
    <>
      <div className={styles.list} role="tablist" aria-label={label}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={tab.id === active ? activeRef : null}
            type="button"
            role="tab"
            id={`${baseId}-${tab.id}`}
            aria-selected={tab.id === active}
            aria-controls={`${baseId}-panel`}
            data-nav-start={tab.id === active ? '' : undefined}
            className={styles.tab}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-${active}`}>
        {children}
      </div>
    </>
  );
}
