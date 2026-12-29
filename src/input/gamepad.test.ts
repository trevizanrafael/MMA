import { describe, expect, it } from 'vitest';
import { createPadReader } from './gamepad';

const pad = (pressed: number[] = [], axes: number[] = [0, 0]) => ({
  buttons: Array.from({ length: 16 }, (_, index) => ({ pressed: pressed.includes(index) })),
  axes,
});

describe('createPadReader', () => {
  it('ignora o que já estava pressionado ao conectar', () => {
    const read = createPadReader();
    expect(read(pad([0]), 0)).toEqual([]);
    expect(read(pad([0]), 16)).toEqual([]);
  });

  it('confirma uma vez por toque', () => {
    const read = createPadReader();
    read(pad(), 0);
    expect(read(pad([0]), 16)).toEqual([{ type: 'confirm' }]);
    expect(read(pad([0]), 2000)).toEqual([]);
    read(pad(), 2016);
    expect(read(pad([0]), 2032)).toEqual([{ type: 'confirm' }]);
  });

  it('repete a direção segurada só depois da espera inicial', () => {
    const read = createPadReader();
    read(pad(), 0);
    const down = [{ type: 'navigate', direction: 'down' }];
    expect(read(pad([13]), 10)).toEqual(down);
    expect(read(pad([13]), 200)).toEqual([]);
    expect(read(pad([13]), 430)).toEqual(down);
    expect(read(pad([13]), 500)).toEqual([]);
    expect(read(pad([13]), 570)).toEqual(down);
  });

  it('respeita a zona morta e usa o eixo dominante do analógico', () => {
    const read = createPadReader();
    read(pad(), 0);
    expect(read(pad([], [0.3, 0.4]), 10)).toEqual([]);
    expect(read(pad([], [-0.9, 0.6]), 20)).toEqual([{ type: 'navigate', direction: 'left' }]);
  });
});
