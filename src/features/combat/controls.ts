import type { MoveId } from '../../domain/combat/moves';
import type { Direction, Position } from '../../domain/combat/state';

/** Botões do jogo. O golpe que cada um solta depende de onde a luta está. */
export const SLOTS = ['one', 'two', 'three', 'low', 'middle', 'high', 'knee', 'slip', 'grapple'] as const;
export type Slot = (typeof SLOTS)[number];
export type Stance = 'standing' | 'holding' | 'held' | 'top' | 'bottom';

const MOVES_BY_SLOT: Record<Stance, Partial<Record<Slot, MoveId>>> = {
  standing: {
    one: 'jab', two: 'cross', three: 'hook', low: 'lowKick', middle: 'bodyKick', high: 'highKick', knee: 'knee', slip: 'slip', grapple: 'takedown',
  },
  holding: { one: 'cPunch', two: 'cElbow', middle: 'drive', high: 'cHeadKnee', knee: 'cKnee', slip: 'breakOff', grapple: 'throw' },
  held: { one: 'cPunch', two: 'cElbow', middle: 'turn', knee: 'cKnee', slip: 'breakOff' },
  top: { one: 'gPunch', two: 'gElbow', three: 'gHammer', low: 'topSub', knee: 'gKnee', slip: 'backOut', grapple: 'pass' },
  bottom: { one: 'bElbow', two: 'upKick', low: 'bottomSub', middle: 'sweep', grapple: 'getUp' },
};
/** Com o modificador, cada botão vira o parente menos comum do golpe. */
const SHIFTED: Record<Slot, MoveId> = {
  one: 'bodyJab', two: 'uppercut', three: 'bodyHook', low: 'frontKick', middle: 'spinKick', high: 'wheelKick', knee: 'elbow', slip: 'backFist', grapple: 'clinch',
};

export const moveFor = (stance: Stance, slot: Slot, isShifted: boolean): MoveId | null =>
  (stance === 'standing' && isShifted ? SHIFTED[slot] : undefined) ?? MOVES_BY_SLOT[stance][slot] ?? null;

/** Golpes que o botão oferece, mas que esta posição não deixa sair. */
export const isOutOfPlace = (move: MoveId, position: Position | null) =>
  ((move === 'bottomSub' || move === 'upKick') && position !== 'guard') || (move === 'pass' && position === 'back');

export const KEY_LABELS: Record<Slot, string> = {
  one: 'J', two: 'K', three: 'L', low: 'U', middle: 'I', high: 'O', knee: 'P', slip: 'Q', grapple: 'E',
};
export const PAD_LABELS: Record<Slot, string> = {
  one: 'X', two: 'Y', three: 'RB', low: 'A', middle: 'B', high: 'R3', knee: 'L3', slip: 'LT', grapple: '↑',
};
const KEYS: Record<string, Slot> = {
  KeyJ: 'one', KeyK: 'two', KeyL: 'three', KeyU: 'low', KeyI: 'middle', KeyO: 'high', KeyP: 'knee', KeyQ: 'slip', KeyE: 'grapple',
};
const WALK: Record<string, Direction> = {
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
};
// Índices do mapeamento "standard" da Gamepad API.
const PAD_SLOTS: readonly [number, Slot][] = [
  [2, 'one'], [3, 'two'], [5, 'three'], [0, 'low'], [1, 'middle'], [11, 'high'], [10, 'knee'], [6, 'slip'], [12, 'grapple'],
];
const PAD = { shift: 4, block: 7, pause: 9 };
const DEADZONE = 0.25;

/** Junta teclado, controle e toque em um estado só. */
export class FightControls {
  private readonly held = new Set<string>();
  private padHeld = new Set<number>();
  private padStick = { x: 0, y: 0, isBlocking: false, isShifted: false };
  private pending: { slot: Slot; isShifted: boolean; at: number } | null = null;
  private direction: Direction | null = null;
  private padDirection: Direction | null = null;
  /** Direcional e guarda da tela de toque. */
  private readonly touch = { x: 0, y: 0, isBlocking: false, isShifted: false };

  constructor(private readonly onPause: () => void) {}

  press(slot: Slot, isShifted = this.touch.isShifted) {
    this.pending = { slot, isShifted, at: performance.now() };
  }

  /** Atualiza o direcional e os botões segurados na tela. */
  setTouch(change: Partial<FightControls['touch']>) {
    Object.assign(this.touch, change);
  }

  point(direction: Direction) {
    this.direction = direction;
  }

  readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      if (!event.repeat) this.onPause();
      return;
    }
    const slot = KEYS[event.code];
    const walk = WALK[event.code];
    if (!slot && !walk && event.code !== 'Space' && event.key !== 'Shift') return;
    event.preventDefault();
    if (event.repeat) return;
    this.held.add(event.code);
    if (slot) this.press(slot, event.shiftKey);
    if (walk) this.direction = walk;
  };

  readonly onKeyUp = (event: KeyboardEvent) => this.held.delete(event.code);

  /** Solta tudo, para nenhuma tecla ficar presa na pausa ou na troca de janela. */
  readonly release = () => {
    this.held.clear();
    this.pending = null;
    this.direction = null;
    Object.assign(this.touch, { x: 0, y: 0, isBlocking: false });
  };

  pollPad(pad: Pick<Gamepad, 'buttons' | 'axes'> | null) {
    if (!pad) {
      this.padStick = { x: 0, y: 0, isBlocking: false, isShifted: false };
      return;
    }
    const isDown = (index: number) => pad.buttons[index]?.pressed ?? false;
    const now = new Set(pad.buttons.map((_, index) => index).filter(isDown));
    const isShifted = isDown(PAD.shift);
    for (const [index, slot] of PAD_SLOTS) if (now.has(index) && !this.padHeld.has(index)) this.press(slot, isShifted);
    if (now.has(PAD.pause) && !this.padHeld.has(PAD.pause)) this.onPause();
    this.padHeld = now;
    const [x = 0, y = 0] = pad.axes;
    const isMoving = Math.hypot(x, y) > DEADZONE;
    this.padStick = { x: isMoving ? x : 0, y: isMoving ? -y : 0, isBlocking: isDown(PAD.block), isShifted };
    const pointed: Direction | null =
      Math.hypot(x, y) < 0.6 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
    if (pointed && pointed !== this.padDirection) this.direction = pointed;
    this.padDirection = pointed;
  }

  private isWalking(direction: Direction) {
    return Object.entries(WALK).some(([code, value]) => value === direction && this.held.has(code)) ? 1 : 0;
  }

  /** Direção pedida na tela: x para a direita, y para longe da câmera. */
  get stick() {
    const x = this.isWalking('right') - this.isWalking('left') + this.padStick.x + this.touch.x;
    const y = this.isWalking('up') - this.isWalking('down') + this.padStick.y + this.touch.y;
    const size = Math.max(1, Math.hypot(x, y));
    return { x: x / size, y: y / size };
  }

  /** O modificador está seguro no teclado ou no controle. */
  get isShifted() {
    return this.held.has('ShiftLeft') || this.held.has('ShiftRight') || this.padStick.isShifted;
  }

  get isBlocking() {
    return this.held.has('Space') || this.padStick.isBlocking || this.touch.isBlocking;
  }

  /** Entrega o último golpe pedido. `isReady` falso guarda o pedido por um instante. */
  takeMove(stance: Stance, isReady: boolean): MoveId | null {
    const { pending } = this;
    if (!pending) return null;
    if (!isReady && performance.now() - pending.at < 220) return null;
    this.pending = null;
    return isReady ? moveFor(stance, pending.slot, pending.isShifted) : null;
  }

  takeDirection(): Direction | null {
    const { direction } = this;
    this.direction = null;
    return direction;
  }
}
