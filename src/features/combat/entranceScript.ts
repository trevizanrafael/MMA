import type { Side } from '../../domain/fight/ending';
import type { Mood } from './render/animator';
import type { Venue } from './render/fightScene';

export type EntranceCue = { kind: 'walk' | 'salute'; side: Side } | { kind: 'faceOff'; side: null };
type Point = [number, number, number];
interface Actor {
  x: number;
  mood: Mood;
  isVisible: boolean;
}

/** Um instante da entrada: quem está onde, e de onde a câmera olha. */
export interface Staging {
  /** Muda a cada corte de câmera. */
  shot: number;
  cue: EntranceCue;
  actors: Record<Side, Actor>;
  eye: Point;
  target: Point;
  /** Deslocamento do atleta para a direita do quadro, em metros, para o nome caber à esquerda. */
  lead: number;
  /** 0 fechado a 1 aberto. */
  gate: number;
}

const SPEED = 1.45;
const SALUTE_SECONDS = 1.7;
const FACE_OFF_SECONDS = 3.8;
/** Onde cada um espera dentro da grade, e a distância da encarada. */
const INSIDE = 2.3;
const NOSE_TO_NOSE = 0.42;
/** Trechos mostrados: saindo do portal e chegando ao octógono, em metros do centro. */
const PATHS: Record<Venue, { far: [number, number]; near: [number, number] }> = {
  arena: { far: [13, 9], near: [7.2, INSIDE] },
  yard: { far: [8.7, 5.9], near: [5.6, INSIDE] },
};

/** Direção de cada canto no eixo do tatame. */
export const signOf = (side: Side) => (side === 'red' ? -1 : 1);
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const ramp = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));
const secondsOf = ([from, to]: [number, number]) => (from - to) / SPEED;

/** A entrada inteira em função do tempo: azul, vermelho e a encarada. Devolve null quando acabou. */
export function stagingAt(time: number, venue: Venue): Staging | null {
  const { far, near } = PATHS[venue];
  const walks = [secondsOf(far), secondsOf(near), SALUTE_SECONDS] as const;
  const each = walks[0] + walks[1] + walks[2];
  const order = time < each ? 0 : 1;
  const local = time - order * each;
  if (local >= each) return faceOff(local - each);

  const side: Side = order === 0 ? 'blue' : 'red';
  const sign = signOf(side);
  const waiting: Actor = { x: signOf('blue') * INSIDE, mood: 'rest', isVisible: order === 1 };
  const stage = (actor: Actor, rest: Omit<Staging, 'actors'>): Staging => ({
    ...rest,
    actors: side === 'blue' ? { blue: actor, red: { x: -INSIDE, mood: 'rest', isVisible: false } } : { red: actor, blue: waiting },
  });

  if (local < walks[0]) {
    const x = far[0] - local * SPEED;
    // A câmera recua mais devagar que ele anda, e ele cresce no quadro.
    const gap = mix(3.9, 2.5, local / walks[0]);
    return stage({ x: sign * x, mood: 'walk', isVisible: true }, {
      shot: order * 2, cue: { kind: 'walk', side }, gate: 0, lead: 0.52,
      eye: [sign * (x - gap), 1.1, sign * 0.5], target: [sign * x, 1.28, 0],
    });
  }
  const isWalking = local < walks[0] + walks[1];
  const x = Math.max(near[1], near[0] - (local - walks[0]) * SPEED);
  const close = ramp(x, near[0], near[1]);
  return stage({ x: sign * x, mood: isWalking ? 'walk' : 'salute', isVisible: true }, {
    shot: order * 2 + 1, cue: { kind: isWalking ? 'walk' : 'salute', side }, lead: 0.5 * close,
    gate: Math.min(ramp(x, 7.2, 6), ramp(x, 3, 3.8)),
    eye: [sign * mix(-0.9, -1.5, close), 1.05, sign * 1.1], target: [sign * x, mix(1, 1.32, close), 0],
  });
}

function faceOff(time: number): Staging | null {
  if (time >= FACE_OFF_SECONDS) return null;
  const angle = mix(0.42, -0.18, time / FACE_OFF_SECONDS);
  const actor = (side: Side): Actor => ({ x: signOf(side) * NOSE_TO_NOSE, mood: 'stare', isVisible: true });
  return {
    shot: 4, cue: { kind: 'faceOff', side: null }, actors: { red: actor('red'), blue: actor('blue') }, gate: 0, lead: 0,
    eye: [Math.sin(angle) * 2.7, 1.5, Math.cos(angle) * 2.7], target: [0, 1.36, 0],
  };
}
