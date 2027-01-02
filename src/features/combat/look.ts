import type { Side } from '../../domain/fight/ending';
import { createRandom, deriveSeed, pick } from '../../domain/random/random';
import type { AthleteLook } from './athleteLooks';
import type { FighterLook } from './render/fighterModel';
import type { Rgb } from './render/skinTexture';

export interface LookSource {
  id: string;
  heightCm: number | null;
  divisionId: string;
  limitKg: number;
  /** Tom tirado da foto do atleta; null sorteia um. */
  tone: Rgb | null;
}

const TONES: readonly Rgb[] = [[222, 178, 152], [205, 158, 130], [188, 138, 108], [164, 114, 84], [132, 88, 63], [98, 64, 47]];
const HAIR_COLORS: readonly Rgb[] = [[28, 21, 17], [44, 30, 21], [74, 49, 30], [24, 22, 22]];
const CORNERS: Record<Side, Pick<FighterLook, 'shorts' | 'gloves' | 'trim'>> = {
  red: { shorts: '#a51f15', gloves: '#b3241a', trim: '#d3d7d0' },
  blue: { shorts: '#164a9c', gloves: '#1c56b4', trim: '#d3d7d0' },
};
const FACE = ['jaw', 'chin', 'nose', 'bridge', 'brow', 'skull', 'cheeks', 'mouth'];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Pálpebra um pouco baixa: o olhar de quem está concentrado, e não assustado. */
const FOCUS = 0.35;

/** Atleta com modelagem própria usa a dele; os outros, um rosto genérico. */
export function lookOf(source: LookSource, side: Side, special: AthleteLook | null = null): FighterLook {
  const look = ownLook(source, side, special);
  return { ...look, morphs: { ...look.morphs, eyeOpen: (look.morphs.eyeOpen ?? 0) - FOCUS } };
}

function ownLook(source: LookSource, side: Side, special: AthleteLook | null): FighterLook {
  const look = genericLook(source, side);
  if (!special) return look;
  const { morphs, ...own } = special;
  const { muscle = 0, lean = 0, heavy = 0 } = look.morphs;
  const file = `athletes/${source.id}`;
  return {
    ...look,
    ...own,
    morphs: { muscle, lean, heavy, ...morphs },
    scalp: 1,
    beard: 1,
    masks: `${file}-hair.webp`,
    tattoo: `${file}-ink.webp`,
  };
}

/** Corpo pela categoria e altura. Rosto e cabelo são sorteados, sempre iguais para o mesmo atleta. */
function genericLook({ id, heightCm, divisionId, limitKg, tone }: LookSource, side: Side): FighterLook {
  const random = createRandom(deriveSeed(0, `aparência-${id}`));
  const isFemale = divisionId.startsWith('womens-');
  const height = clamp((heightCm ?? (isFemale ? 152 : 142) + limitKg * (isFemale ? 0.24 : 0.45)) / 100, 1.5, 2.08);
  // Lutador desidrata para bater o peso: no octógono está alguns quilos acima do limite.
  const mass = (limitKg * 1.06) / height ** 2;
  const average = isFemale ? 22.5 : 25;
  const spread = (size: number) => (random() - 0.5) * 2 * size;
  const morphs: Record<string, number> = {
    muscle: clamp((isFemale ? 0.34 : 0.62) + spread(0.16), 0, 1),
    lean: clamp((average - mass) * 0.14, 0, 0.8),
    heavy: clamp((mass - average - 1) * 0.11, 0, 0.85),
    soft: limitKg > 100 ? random() * 0.45 : 0,
  };
  for (const part of FACE) morphs[part] = spread(0.65);
  const scalp = pick(random, [0.5, 0.9, 1, 1]);
  const hair = isFemale ? 'ponytail01' : random() < 0.6 ? pick(random, ['short02', 'short04']) : null;
  const beard = isFemale ? 0 : pick(random, [0, 0.35, 0.7, 0.9]);
  return {
    sex: isFemale ? 'female' : 'male',
    morphs,
    hair,
    height,
    ...CORNERS[side],
    tone: tone ?? pick(random, TONES),
    hairColor: pick(random, HAIR_COLORS),
    scalp: hair ? 1 : scalp,
    beard,
    fur: { top: hair ? 0 : 0.5, side: hair ? 0 : 0.25, beard: beard * 0.7, chin: beard * 1.3, curl: 0 },
  };
}
