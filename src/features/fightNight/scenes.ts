import type { Beat, FightStory, Side } from '../../domain/fight/story';

export type Scene =
  | { type: 'intro' | 'faceOff' | 'finish' | 'cards' | 'verdict' }
  | { type: 'walkout'; side: Side }
  | { type: 'bell'; round: number }
  | { type: 'beat'; round: number; beat: Beat; /** Lances do round até este. */ soFar: Beat[] };

/** A noite inteira em ordem: abertura, entradas, encarada, rounds, fim e veredito. A luta jogada já foi vista: fica o que falta. */
export function buildScenes({ rounds, ending }: FightStory, isPlayed = false): Scene[] {
  const isFinish = ending.method !== 'decision' && ending.method !== 'draw';
  if (isPlayed) return [...(isFinish ? [] : [{ type: 'cards' } as const]), { type: 'verdict' }];
  return [
    { type: 'intro' },
    { type: 'walkout', side: 'blue' },
    { type: 'walkout', side: 'red' },
    { type: 'faceOff' },
    ...rounds.flatMap(({ number, beats }): Scene[] => [
      { type: 'bell', round: number },
      ...beats.map((beat, index): Scene => ({ type: 'beat', round: number, beat, soFar: beats.slice(0, index + 1) })),
    ]),
    { type: isFinish ? 'finish' : 'cards' },
    { type: 'verdict' },
  ];
}

const DURATIONS = { intro: 2300, walkout: 2200, faceOff: 2600, bell: 1300, beat: 1250, finish: 2600, cards: 4200 };
const BIG_BEAT = 1900;

export const isBig = ({ kind }: Beat) => kind === 'knockdown' || kind === 'finish';

/** null na última cena, que espera o jogador. */
export function durationOf(scene: Scene): number | null {
  if (scene.type === 'verdict') return null;
  if (scene.type === 'beat' && isBig(scene.beat)) return BIG_BEAT;
  return DURATIONS[scene.type];
}
