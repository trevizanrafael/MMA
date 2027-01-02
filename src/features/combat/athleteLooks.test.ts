import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AthleteLook } from './athleteLooks';

const MODELS = 'public/models/';
const looks = JSON.parse(readFileSync(`${MODELS}athletes.json`, 'utf8')) as Record<string, AthleteLook>;
const { fighters } = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as { fighters: Record<string, unknown> };

describe('athletes.json', () => {
  it('tem todos os arquivos que cada atleta usa', () => {
    expect(Object.keys(looks).length).toBeGreaterThanOrEqual(172);
    for (const [id, { hair, morphs, tone }] of Object.entries(looks)) {
      expect(fighters, id).toHaveProperty([id]);
      const files = [`athletes/${id}-hair.webp`, `athletes/${id}-ink.webp`, ...(hair ? [`${hair}.bin`, `${hair}.webp`] : [])];
      expect(files.filter((file) => !existsSync(MODELS + file)), id).toEqual([]);
      expect(tone.every((value) => value >= 0 && value <= 255), id).toBe(true);
      expect(Object.values(morphs).every((value) => Math.abs(value) <= 1.3), id).toBe(true);
    }
  });

  it('mostra foto ou retrato de todo atleta modelado', () => {
    const photos = JSON.parse(readFileSync('public/data/photos.json', 'utf8')) as Record<string, unknown>;
    const portraits = JSON.parse(readFileSync('public/data/portraits.json', 'utf8')) as string[];
    expect(Object.keys(looks).filter((id) => !photos[id] && !portraits.includes(id))).toEqual([]);
    expect(portraits.filter((id) => !existsSync(`public/portraits/${id}.webp`))).toEqual([]);
  });

  it('dá a cada atleta um rosto só dele', () => {
    const faces = Object.values(looks).map(({ morphs }) => JSON.stringify(morphs));
    expect(new Set(faces).size).toBe(faces.length);
  });
});
