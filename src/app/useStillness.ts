import { usePreferences } from './preferencesContext';

/** true quando o jogador, no jogo ou no aparelho, pediu para reduzir as animações. */
export function useStillness(): boolean {
  const { preferences } = usePreferences();
  return preferences.motion === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
