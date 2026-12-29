import type { Action, Direction } from './actions';

export interface PadSnapshot {
  buttons: readonly { pressed: boolean }[];
  axes: readonly number[];
}

const DEADZONE = 0.5;
const REPEAT_DELAY_MS = 420;
const REPEAT_INTERVAL_MS = 140;

// Índices do mapeamento "standard" da Gamepad API.
const BUTTON_ACTIONS: readonly [number, Action][] = [
  [0, { type: 'confirm' }],
  [1, { type: 'back' }],
  [4, { type: 'section', step: -1 }],
  [5, { type: 'section', step: 1 }],
];
const DPAD: readonly [number, Direction][] = [
  [12, 'up'],
  [13, 'down'],
  [14, 'left'],
  [15, 'right'],
];

function readDirection(pad: PadSnapshot): Direction | null {
  const dpad = DPAD.find(([index]) => pad.buttons[index]?.pressed);
  if (dpad) return dpad[1];
  const x = pad.axes[0] ?? 0;
  const y = pad.axes[1] ?? 0;
  if (Math.max(Math.abs(x), Math.abs(y)) < DEADZONE) return null;
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'right' : 'left';
  return y > 0 ? 'down' : 'up';
}

/**
 * Converte leituras sucessivas em ações: botões disparam uma vez por toque e
 * direções repetem enquanto seguradas. A primeira leitura só registra o estado,
 * para que o botão usado ao conectar o controle não confirme nada sozinho.
 */
export function createPadReader() {
  let held: Set<number> | null = null;
  let direction: Direction | null = null;
  let repeatAt = 0;

  return (pad: PadSnapshot, now: number): Action[] => {
    const previous = held;
    held = new Set(BUTTON_ACTIONS.map(([index]) => index).filter((index) => pad.buttons[index]?.pressed));
    const nextDirection = readDirection(pad);
    const changed = nextDirection !== direction;
    direction = nextDirection;
    if (changed) repeatAt = now + REPEAT_DELAY_MS;
    if (previous === null) return [];

    const actions: Action[] = [];
    if (nextDirection && (changed || now >= repeatAt)) {
      if (!changed) repeatAt = now + REPEAT_INTERVAL_MS;
      actions.push({ type: 'navigate', direction: nextDirection });
    }
    for (const [index, action] of BUTTON_ACTIONS) {
      if (held.has(index) && !previous.has(index)) actions.push(action);
    }
    return actions;
  };
}
