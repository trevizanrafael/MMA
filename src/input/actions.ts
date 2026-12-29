export type Direction = 'up' | 'down' | 'left' | 'right';

export type InputDevice = 'pointer' | 'keyboard' | 'gamepad';

export type Action =
  | { type: 'navigate'; direction: Direction }
  | { type: 'confirm' }
  | { type: 'back' }
  | { type: 'section'; step: 1 | -1 };
