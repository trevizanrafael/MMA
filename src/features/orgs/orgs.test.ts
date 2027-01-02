import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leagueOf } from '../../domain/contracts/leagues';
import { beltDesigns } from './beltDesigns';
import { arenaLookOf } from './orgTheme';

const css = readFileSync('src/styles/orgs.css', 'utf8');
const ORGS = ['ufc', 'pfl', 'one', 'ksw', 'vira-lata'];

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

describe.each(ORGS)('identidade: %s', (id) => {
  const block = css.split(`[data-org='${id}']`)[1]?.split('}')[0] ?? '';
  const color = (name: string) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1] ?? '';

  it('existe nas ligas do jogo e tem cinturão e arena próprios', () => {
    expect(leagueOf(id)).toBeDefined();
    expect(beltDesigns[id]).toBeDefined();
    expect(arenaLookOf(id).name).not.toBe('MMA');
  });

  it('mantém o texto legível', () => {
    expect(contrast(color('accent'), color('arena-900'))).toBeGreaterThan(4.5);
    expect(contrast(color('accent'), color('accent-ink'))).toBeGreaterThan(4.5);
  });
});

it('sem organização, a arena é a da casa', () => {
  expect(arenaLookOf(null).name).toBe('MMA');
});
