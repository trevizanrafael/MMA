import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOVES } from '../../domain/combat/moves';
import { FightControls, moveFor, SLOTS } from './controls';

const key = (code: string, extra: object = {}) =>
  ({ code, key: code, repeat: false, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, preventDefault: () => undefined, ...extra }) as KeyboardEvent;
const pad = (pressed: number[], axes = [0, 0]) => ({
  axes,
  buttons: Array.from({ length: 17 }, (_, index) => ({ pressed: pressed.includes(index), touched: false, value: 0 })),
});

describe('moveFor', () => {
  it('troca o golpe conforme a posição e o modificador', () => {
    expect(moveFor('standing', 'two', false)).toBe('cross');
    expect(moveFor('standing', 'two', true)).toBe('uppercut');
    expect(moveFor('standing', 'low', true)).toBe('frontKick');
    expect(moveFor('top', 'two', true)).toBe('gElbow');
    expect(moveFor('bottom', 'grapple', false)).toBe('getUp');
    expect(moveFor('bottom', 'high', false)).toBeNull();
  });
});

it('todo golpe do jogo tem um botão', () => {
  const reachable = (['standing', 'holding', 'held', 'top', 'bottom'] as const).flatMap((stance) =>
    SLOTS.flatMap((slot) => [moveFor(stance, slot, false), moveFor(stance, slot, true)]),
  );
  for (const move of Object.keys(MOVES)) expect(reachable, move).toContain(move);
});

describe('FightControls', () => {
  afterEach(() => vi.useRealTimers());

  it('anda enquanto a tecla está segurada e solta tudo na pausa', () => {
    const controls = new FightControls(() => undefined);
    controls.onKeyDown(key('KeyD'));
    controls.onKeyDown(key('Space'));
    expect(controls.stick).toEqual({ x: 1, y: 0 });
    expect(controls.isBlocking).toBe(true);
    controls.release();
    expect(controls.stick).toEqual({ x: 0, y: 0 });
    expect(controls.isBlocking).toBe(false);
  });

  it('guarda o golpe por um instante quando o lutador não pode agir', () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const controls = new FightControls(() => undefined);
    controls.onKeyDown(key('KeyJ', { shiftKey: true }));
    expect(controls.takeMove('standing', false)).toBeNull();
    vi.advanceTimersByTime(100);
    expect(controls.takeMove('standing', true)).toBe('bodyJab');
    expect(controls.takeMove('standing', true)).toBeNull();
    controls.onKeyDown(key('KeyJ'));
    vi.advanceTimersByTime(400);
    expect(controls.takeMove('standing', false)).toBeNull();
    expect(controls.takeMove('standing', true)).toBeNull();
  });

  it('lê o controle: um golpe por aperto, direção e pausa', () => {
    const onPause = vi.fn();
    const controls = new FightControls(onPause);
    controls.pollPad(pad([2], [0.9, 0]));
    expect(controls.takeMove('standing', true)).toBe('jab');
    expect(controls.takeDirection()).toBe('right');
    expect(controls.stick.x).toBeCloseTo(0.9);
    controls.pollPad(pad([2, 9], [0.9, 0]));
    expect(controls.takeMove('standing', true)).toBeNull();
    expect(controls.takeDirection()).toBeNull();
    expect(onPause).toHaveBeenCalledOnce();
  });
});
