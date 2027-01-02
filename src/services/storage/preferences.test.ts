import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, loadPreferences, parsePreferences, savePreferences } from './preferences';

describe('preferências', () => {
  it('salva e lê o mesmo valor', () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    };
    const preferences = { motion: 'reduced', textSize: 'large', showPrompts: false, sound: false, fightLevel: 'hard', roundLength: 'long' } as const;
    expect(savePreferences(() => storage, preferences)).toBe(true);
    expect(loadPreferences(() => storage)).toEqual(preferences);
  });

  it('recupera o padrão com JSON quebrado ou campo inválido', () => {
    expect(parsePreferences('{oops')).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences('null')).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences('{"motion":"reduced","textSize":9}')).toEqual({ ...DEFAULT_PREFERENCES, motion: 'reduced' });
  });

  it('não quebra quando o armazenamento está bloqueado', () => {
    const blocked = () => {
      throw new Error('SecurityError');
    };
    expect(loadPreferences(blocked)).toEqual(DEFAULT_PREFERENCES);
    expect(savePreferences(blocked, DEFAULT_PREFERENCES)).toBe(false);
  });
});
