import { expect, it } from 'vitest';
import { toneFrom } from './photoTone';

const fill = (color: number[], count: number) => Array.from({ length: count }, () => color).flat();

it('acha o tom da pele e ignora fundo transparente, roupa e foto sem pele', () => {
  const pixels = [...fill([190, 140, 112, 255], 100), ...fill([190, 140, 112, 0], 500), ...fill([40, 60, 200, 255], 300)];
  expect(toneFrom(new Uint8ClampedArray(pixels))).toEqual([190, 140, 112]);
  expect(toneFrom(new Uint8ClampedArray(fill([128, 128, 128, 255], 400)))).toBeNull();
});
