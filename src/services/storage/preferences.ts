import { LEVELS, type Level } from '../../domain/combat/ai';

export const ROUND_LENGTHS = ['short', 'medium', 'long'] as const;
export type RoundLength = (typeof ROUND_LENGTHS)[number];

export interface Preferences {
  motion: 'system' | 'reduced';
  textSize: 'normal' | 'large';
  showPrompts: boolean;
  sound: boolean;
  /** Últimas escolhas da luta jogada. */
  fightLevel: Level;
  roundLength: RoundLength;
}

export const DEFAULT_PREFERENCES: Preferences = {
  motion: 'system',
  textSize: 'normal',
  showPrompts: true,
  sound: true,
  fightLevel: 'normal',
  roundLength: 'medium',
};

// O prefixo evita colisão com outros projetos na mesma origem do GitHub Pages.
export const PREFERENCES_KEY = 'mma:preferences';

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

/** Cada campo é validado sozinho: um valor inválido volta ao padrão sem derrubar os outros. */
export function parsePreferences(raw: string | null): Preferences {
  let data: unknown;
  try {
    data = JSON.parse(raw ?? 'null');
  } catch {
    return DEFAULT_PREFERENCES;
  }
  if (typeof data !== 'object' || data === null) return DEFAULT_PREFERENCES;
  const { motion, textSize, showPrompts, sound, fightLevel, roundLength } = data as Record<string, unknown>;
  return {
    motion: motion === 'system' || motion === 'reduced' ? motion : DEFAULT_PREFERENCES.motion,
    textSize: textSize === 'normal' || textSize === 'large' ? textSize : DEFAULT_PREFERENCES.textSize,
    showPrompts: typeof showPrompts === 'boolean' ? showPrompts : DEFAULT_PREFERENCES.showPrompts,
    sound: typeof sound === 'boolean' ? sound : DEFAULT_PREFERENCES.sound,
    fightLevel: LEVELS.find((level) => level === fightLevel) ?? DEFAULT_PREFERENCES.fightLevel,
    roundLength: ROUND_LENGTHS.find((length) => length === roundLength) ?? DEFAULT_PREFERENCES.roundLength,
  };
}

/** Recebe uma função porque só acessar `localStorage` já lança erro quando ele está bloqueado. */
export function loadPreferences(getStorage: () => ReadableStorage): Preferences {
  try {
    return parsePreferences(getStorage().getItem(PREFERENCES_KEY));
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(getStorage: () => WritableStorage, preferences: Preferences): boolean {
  try {
    getStorage().setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}
