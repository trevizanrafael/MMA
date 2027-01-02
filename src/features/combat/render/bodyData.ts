import { loadModel, type ModelFile } from './modelFile';

export const BONES = [
  'pelvis', 'spine1', 'spine2', 'chest', 'neck', 'head',
  'clavicle_l', 'upperarm_l', 'forearm_l', 'hand_l', 'thigh_l', 'calf_l', 'foot_l', 'toe_l',
  'clavicle_r', 'upperarm_r', 'forearm_r', 'hand_r', 'thigh_r', 'calf_r', 'foot_r', 'toe_r',
] as const;
export type BoneName = (typeof BONES)[number];
export type BodySex = 'male' | 'female';
/** Centro e raio do olho esquerdo. */
type Eye = [number, number, number, number];

interface Header {
  bones: [string, number][];
  groups: { name: string; start: number; count: number }[];
  morphs: Record<string, number>;
  eye: Eye;
  /** Quanto cada forma leva o olho junto. */
  eyes: Record<string, Eye>;
}

/** Corpo pronto para virar malha: formas aplicadas e esqueleto no lugar. */
export interface BodyShape {
  groups: Header['groups'];
  eye: Eye;
  position: Float32Array;
  /** O mesmo corpo com o músculo exagerado: só as normais saem daqui, para a luz desenhar a musculatura. */
  relief: Float32Array;
  uv: Float32Array;
  index: Uint32Array;
  /** Vértices com o mesmo número são o mesmo ponto do corpo, separado só na textura. */
  weld: Uint32Array;
  /** Número do vértice no corpo original, por onde os penteados se prendem; 65535 não tem. */
  origin: Uint16Array;
  skinIndex: Uint8Array;
  skinWeight: Uint8Array;
  parents: number[];
  joints: Float32Array;
}

export const loadBody = (sex: BodySex) => loadModel<Header>(sex);

const RELIEF = { male: 2.3, female: 1.1 };

/** Soma as formas ao corpo base. */
export function shapeBody({ header, take }: ModelFile<Header>, sex: BodySex, morphs: Record<string, number>): BodyShape {
  const position = take<Float32Array>('position').slice();
  const joints = take<Float32Array>('joints').slice();
  const eye: Eye = [...header.eye];
  for (const [name, amount] of Object.entries(morphs)) {
    // Formas de dois lados: o sinal escolhe qual.
    const key = name in header.morphs ? name : `${name}${amount < 0 ? '-' : '+'}`;
    const scale = header.morphs[key];
    if (scale === undefined || amount === 0) continue;
    const weight = key === name ? amount : Math.abs(amount);
    const delta = take<Int16Array>(`${key}.delta`);
    take<Uint16Array>(`${key}.index`).forEach((vertex, order) => {
      for (let axis = 0; axis < 3; axis += 1) {
        position[vertex * 3 + axis] = (position[vertex * 3 + axis] ?? 0) + (delta[order * 3 + axis] ?? 0) * scale * weight;
      }
    });
    take<Float32Array>(`${key}.joints`).forEach((value, place) => {
      joints[place] = (joints[place] ?? 0) + value * weight;
    });
    header.eyes[key]?.forEach((value, axis) => {
      eye[axis] = (eye[axis] ?? 0) + value * weight;
    });
  }
  const relief = position.slice();
  const muscle = take<Int16Array>('muscle.delta');
  const strength = (header.morphs.muscle ?? 0) * RELIEF[sex];
  take<Uint16Array>('muscle.index').forEach((vertex, order) => {
    for (let axis = 0; axis < 3; axis += 1) {
      relief[vertex * 3 + axis] = (relief[vertex * 3 + axis] ?? 0) + (muscle[order * 3 + axis] ?? 0) * strength;
    }
  });
  return {
    eye,
    relief,
    groups: header.groups,
    position,
    joints,
    uv: take('uv'),
    index: take('index'),
    weld: take('weld'),
    origin: take('origin'),
    skinIndex: take('skinIndex'),
    skinWeight: take('skinWeight'),
    parents: header.bones.map(([, parent]) => parent),
  };
}
