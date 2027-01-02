import type { FurStyle } from './render/furShell';
import { MODELS } from './render/modelFile';
import type { Rgb } from './render/skinTexture';

/** Modelagem própria de um atleta; feita em scripts/fighters3d. */
export interface AthleteLook {
  morphs: Record<string, number>;
  tone: Rgb;
  hair: string | null;
  hairColor: Rgb;
  beardColor?: Rgb;
  browColor?: Rgb;
  eyes?: string;
  trim?: string;
  hairCut?: number;
  hairWave?: number;
  braids?: 1 | 2;
  bun?: boolean;
  locks?: number;
  fur: FurStyle;
}

let looks: Promise<Record<string, AthleteLook>> | undefined;

async function load(): Promise<Record<string, AthleteLook>> {
  const response = await fetch(`${MODELS}athletes.json`);
  if (!response.ok) throw new Error(`Aparências indisponíveis: ${response.status}`);
  return (await response.json()) as Record<string, AthleteLook>;
}

/** Aparência especial do atleta; null para quem usa o rosto sorteado ou se o arquivo não chegar. */
export async function readAthleteLook(id: string): Promise<AthleteLook | null> {
  looks ??= load();
  try {
    return (await looks)[id] ?? null;
  } catch (error) {
    console.error(error);
    looks = undefined;
    return null;
  }
}
