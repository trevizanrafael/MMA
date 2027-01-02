import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshStandardMaterial, type Texture } from 'three';
import { BONES, type BodyShape } from './bodyData';
import type { ModelFile } from './modelFile';
import { smoothNormals } from './normals';
import type { Rgb } from './skinTexture';

interface HairStyle {
  hairColor: Rgb;
  hairCut?: number;
  hairWave?: number;
}

export interface HairHeader {
  /** Em x, y e z: dois pontos da cabeça e a distância entre eles no crânio original. */
  scales: [number, number, number][];
}

/** Refaz o penteado em cima do crânio deste atleta, no espaço do osso da cabeça. */
export function createHair({ header, take }: ModelFile<HairHeader>, shape: BodyShape, map: Texture, style: HairStyle): Mesh {
  const places = new Map<number, number>();
  shape.origin.forEach((origin, vertex) => {
    if (origin !== 0xffff) places.set(origin, vertex * 3);
  });
  const at = (origin: number, axis: number) => shape.position[(places.get(origin) ?? 0) + axis] ?? 0;
  const scale = header.scales.map(([from, to, size], axis) => Math.abs(at(from, axis) - at(to, axis)) / size);
  const refs = take<Uint32Array>('refs');
  const shares = take<Float32Array>('shares');
  const offsets = take<Float32Array>('offsets');
  const head = BONES.indexOf('head') * 3;
  const position = new Float32Array(refs.length);
  for (let place = 0; place < position.length; place += 1) {
    const axis = place % 3;
    const first = place - axis;
    let sum = (offsets[place] ?? 0) * (scale[axis] ?? 0) - (shape.joints[head + axis] ?? 0);
    for (let corner = 0; corner < 3; corner += 1) sum += at(refs[first + corner] ?? 0, axis) * (shares[first + corner] ?? 0);
    position[place] = sum;
  }
  const { hairColor, hairCut = -Infinity, hairWave = 0 } = style;
  for (let at = 0; hairWave && at < position.length; at += 3) {
    // Cresce para baixo: a raiz fica no lugar.
    const height = position[at + 1] ?? 0;
    const swing = hairWave * Math.min(1, Math.max(0, (0.16 - height) * 7));
    const turn = height * 95 + (position[at] ?? 0) * 40;
    position[at] = (position[at] ?? 0) + Math.sin(turn) * swing + Math.sign(position[at] ?? 0) * swing * 0.8;
    position[at + 2] = (position[at + 2] ?? 0) + Math.cos(turn * 0.8) * swing;
  }
  const whole = take<Uint32Array>('index');
  const index = whole.filter((_, place) => [0, 1, 2].every((corner) => (position[(whole[place - (place % 3) + corner] ?? 0) * 3 + 1] ?? 0) > hairCut));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(smoothNormals(position, index, take('weld')), 3));
  geometry.setAttribute('uv', new BufferAttribute(take<Float32Array>('uv'), 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  // A textura é cinza-médio; o ganho devolve a cor pedida.
  const tint = new Color(`rgb(${hairColor.map((value) => Math.round(value)).join(',')})`).multiplyScalar(2.6);
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ map, color: tint, alphaTest: 0.35, side: DoubleSide, roughness: 0.55 }));
  mesh.castShadow = true;
  return mesh;
}
