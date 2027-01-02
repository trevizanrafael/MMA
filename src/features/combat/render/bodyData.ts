/** Pasta dos modelos 3D publicados com o jogo. */
export const MODELS = `${import.meta.env.BASE_URL}models/`;

export const BONES = [
  'pelvis', 'spine1', 'spine2', 'chest', 'neck', 'head',
  'clavicle_l', 'upperarm_l', 'forearm_l', 'hand_l', 'thigh_l', 'calf_l', 'foot_l', 'toe_l',
  'clavicle_r', 'upperarm_r', 'forearm_r', 'hand_r', 'thigh_r', 'calf_r', 'foot_r', 'toe_r',
] as const;
export type BoneName = (typeof BONES)[number];
export type BodySex = 'male' | 'female';

interface Header {
  bones: [string, number][];
  groups: { name: string; start: number; count: number }[];
  arrays: Record<string, [string, number]>;
  morphs: Record<string, number>;
  /** Centro e raio do olho esquerdo. */
  eye: [number, number, number, number];
}

/** Corpo pronto para virar malha: formas aplicadas e esqueleto no lugar. */
export interface BodyShape {
  groups: Header['groups'];
  eye: Header['eye'];
  position: Float32Array;
  /** O mesmo corpo com o músculo exagerado: só as normais saem daqui, para a luz desenhar a musculatura. */
  relief: Float32Array;
  uv: Float32Array;
  index: Uint32Array;
  /** Vértices com o mesmo número são o mesmo ponto do corpo, separado só na textura. */
  weld: Uint32Array;
  skinIndex: Uint8Array;
  skinWeight: Uint8Array;
  parents: number[];
  joints: Float32Array;
}

const TYPES = { f4: Float32Array, u4: Uint32Array, u1: Uint8Array, i2: Int16Array } as const;
const isKnown = (kind: string): kind is keyof typeof TYPES => kind in TYPES;

async function inflate(response: Response): Promise<ArrayBuffer> {
  if (!response.ok || !response.body) throw new Error(`Modelo indisponível: ${response.status}`);
  const packed = await response.arrayBuffer();
  const magic = new Uint8Array(packed, 0, 2);
  // Alguns servidores já entregam o arquivo descompactado.
  if (magic[0] !== 0x1f || magic[1] !== 0x8b) return packed;
  return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export const loadBody = async (sex: BodySex) => inflate(await fetch(`${MODELS}${sex}.bin`));

const RELIEF = { male: 2.3, female: 1.1 };

/** Soma as formas ao corpo base. Cada rosto é genérico: nenhum imita uma pessoa real. */
export function shapeBody(buffer: ArrayBuffer, sex: BodySex, morphs: Record<string, number>): BodyShape {
  const size = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))) as Header;
  const arrays: Record<string, Float32Array | Uint32Array | Uint8Array | Int16Array> = {};
  let offset = 4 + size;
  for (const [name, [kind, length]] of Object.entries(header.arrays)) {
    if (!isKnown(kind)) throw new Error(`Tipo desconhecido no modelo: ${kind}`);
    const array = new TYPES[kind](buffer, offset, length);
    arrays[name] = array;
    offset += Math.ceil(array.byteLength / 4) * 4;
  }
  const take = <T,>(name: string) => arrays[name] as T;
  const position = take<Float32Array>('position').slice();
  const joints = take<Float32Array>('joints').slice();
  for (const [name, amount] of Object.entries(morphs)) {
    // Formas de dois lados: o sinal escolhe qual.
    const key = name in header.morphs ? name : `${name}${amount < 0 ? '-' : '+'}`;
    const scale = header.morphs[key];
    if (scale === undefined || amount === 0) continue;
    const weight = key === name ? amount : Math.abs(amount);
    const delta = take<Int16Array>(`${key}.delta`);
    take<Uint32Array>(`${key}.index`).forEach((vertex, order) => {
      for (let axis = 0; axis < 3; axis += 1) {
        position[vertex * 3 + axis] = (position[vertex * 3 + axis] ?? 0) + (delta[order * 3 + axis] ?? 0) * scale * weight;
      }
    });
    take<Float32Array>(`${key}.joints`).forEach((value, place) => {
      joints[place] = (joints[place] ?? 0) + value * weight;
    });
  }
  const relief = position.slice();
  const muscle = take<Int16Array>('muscle.delta');
  const strength = (header.morphs.muscle ?? 0) * RELIEF[sex];
  take<Uint32Array>('muscle.index').forEach((vertex, order) => {
    for (let axis = 0; axis < 3; axis += 1) {
      relief[vertex * 3 + axis] = (relief[vertex * 3 + axis] ?? 0) + (muscle[order * 3 + axis] ?? 0) * strength;
    }
  });
  return {
    eye: header.eye,
    relief,
    groups: header.groups,
    position,
    joints,
    uv: take('uv'),
    index: take('index'),
    weld: take('weld'),
    skinIndex: take('skinIndex'),
    skinWeight: take('skinWeight'),
    parents: header.bones.map(([, parent]) => parent),
  };
}
