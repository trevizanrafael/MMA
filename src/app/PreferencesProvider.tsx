import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  savePreferences,
  type Preferences,
} from '../services/storage/preferences';
import { setSoundEnabled } from '../services/audio/arenaAudio';
import { PreferencesContext } from './preferencesContext';

const getStorage = () => window.localStorage;

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(() => loadPreferences(getStorage));
  const [saved, setSaved] = useState(true);

  const apply = useCallback((next: Preferences) => {
    setPreferences(next);
    setSaved(savePreferences(getStorage, next));
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = preferences.motion;
    root.dataset.text = preferences.textSize;
    setSoundEnabled(preferences.sound);
  }, [preferences]);

  const value = useMemo(
    () => ({
      preferences,
      saved,
      update: (changes: Partial<Preferences>) => apply({ ...preferences, ...changes }),
      reset: () => apply(DEFAULT_PREFERENCES),
    }),
    [preferences, saved, apply],
  );
  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}
