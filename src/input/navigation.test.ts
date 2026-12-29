import { describe, expect, it } from 'vitest';
import { actionFromKey } from './keyboard';
import { pickNext, type Box } from './spatial';

const box = (left: number, top: number, width = 100, height = 40): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});
const key = (name: string, extra = {}) => ({ key: name, ctrlKey: false, altKey: false, metaKey: false, ...extra });

describe('actionFromKey', () => {
  it('aceita setas e WASD, inclusive com Caps Lock', () => {
    const up = { type: 'navigate', direction: 'up' };
    expect(actionFromKey(key('ArrowUp'))).toEqual(up);
    expect(actionFromKey(key('W'))).toEqual(up);
  });

  it('não captura atalhos do navegador nem Enter', () => {
    expect(actionFromKey(key('s', { ctrlKey: true }))).toBeNull();
    expect(actionFromKey(key('Enter'))).toBeNull();
  });
});

describe('pickNext', () => {
  it('prefere o alvo alinhado ao mais próximo na diagonal', () => {
    expect(pickNext(box(0, 0), [box(300, 50), box(0, 120)], 'down')).toBe(1);
  });

  it('não muda de linha ao ir para o lado', () => {
    expect(pickNext(box(0, 0), [box(200, 100)], 'right')).toBe(-1);
    expect(pickNext(box(0, 0), [box(200, 100), box(400, 0)], 'right')).toBe(1);
  });

  it('devolve -1 quando não há nada na direção', () => {
    expect(pickNext(box(0, 0), [box(0, 100)], 'up')).toBe(-1);
  });
});
