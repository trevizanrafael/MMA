import type { Action } from './actions';

type KeyPress = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'altKey' | 'metaKey'>;

const KEY_ACTIONS: Record<string, Action> = {
  arrowup: { type: 'navigate', direction: 'up' },
  w: { type: 'navigate', direction: 'up' },
  arrowdown: { type: 'navigate', direction: 'down' },
  s: { type: 'navigate', direction: 'down' },
  arrowleft: { type: 'navigate', direction: 'left' },
  a: { type: 'navigate', direction: 'left' },
  arrowright: { type: 'navigate', direction: 'right' },
  d: { type: 'navigate', direction: 'right' },
  escape: { type: 'back' },
  q: { type: 'section', step: -1 },
  e: { type: 'section', step: 1 },
};

/** Enter e Espaço ficam de fora: botões e links já confirmam nativamente. */
export function actionFromKey(press: KeyPress): Action | null {
  if (press.ctrlKey || press.altKey || press.metaKey) return null;
  return KEY_ACTIONS[press.key.toLowerCase()] ?? null;
}
