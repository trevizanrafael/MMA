import { createContext, useContext } from 'react';
import type { Preferences } from '../services/storage/preferences';

export interface PreferencesState {
  preferences: Preferences;
  /** false quando o navegador recusou a última gravação. */
  saved: boolean;
  update: (changes: Partial<Preferences>) => void;
  reset: () => void;
}

export const PreferencesContext = createContext<PreferencesState | null>(null);

export function usePreferences(): PreferencesState {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences precisa estar dentro de PreferencesProvider');
  return value;
}
