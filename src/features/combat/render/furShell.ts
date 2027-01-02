import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Matrix4, MeshStandardMaterial, SkinnedMesh, type Skeleton } from 'three';
import type { BodyShape } from './bodyData';
import type { Rgb } from './skinTexture';

/** Comprimentos em centímetros. */
export interface FurLength {
  top: number;
  side: number;
  beard: number;
  chin: number;
}
export interface FurStyle extends FurLength {
  /** 0 liso, 1 cacheado. */
  curl: number;
}

/** Mais cascas em cabelo comprido, para os fios não virarem pontos soltos. */
const layersOf = ({ top, side, beard, chin }: FurLength) => Math.min(22, Math.max(8, Math.round(Math.max(top, side, beard, chin) * 3.2)));
const mix = (from: number, to: number, share: number) => from + (to - from) * Math.min(1, Math.max(0, share));

/** Cabelo curto e barba com volume: cascas da própria pele, cada vez com menos fios. */
export function createFur(
  shape: BodyShape,
  normals: Float32Array,
  masks: HTMLCanvasElement,
  style: FurStyle,
  colors: { hair: Rgb; beard: Rgb },
  skeleton: Skeleton,
): SkinnedMesh | null {
  const pixels = masks.getContext('2d')?.getImageData(0, 0, masks.width, masks.height);
  const skin = shape.groups.find(({ name }) => name === 'skin');
  if (!pixels || !skin) return null;
  const { position, uv } = shape;
  const count = position.length / 3;
  const length = new Float32Array(count);
  const beardness = new Float32Array(count);
  const [, eyeY, , radius] = shape.eye;
  const unit = radius * 8;
  for (let vertex = 0; vertex < count; vertex += 1) {
    const height = ((position[vertex * 3 + 1] ?? 0) - eyeY) / unit;
    if (height < -2.2) continue;
    const x = Math.min(masks.width - 1, Math.floor((uv[vertex * 2] ?? 0) * masks.width));
    const y = Math.min(masks.height - 1, Math.floor((1 - (uv[vertex * 2 + 1] ?? 0)) * masks.height));
    const at = (y * masks.width + x) * 4;
    const scalp = (pixels.data[at] ?? 0) / 255;
    const beard = (pixels.data[at + 1] ?? 0) / 255;
    const grown = scalp * mix(style.side, style.top, (height - 0.3) / 0.55);
    // Rente na costeleta, cheia no queixo.
    const bearded = beard * mix(style.beard * 0.3, mix(style.beard, style.chin, (-0.85 - height) / 0.45), (-0.25 - height) / 0.5);
    const longest = Math.max(grown, bearded);
    // Abaixo de dois milímetros, a pintura rente basta.
    length[vertex] = longest < 0.2 ? 0 : longest / 100;
    beardness[vertex] = bearded > grown ? 1 : 0;
  }
  const used = new Map<number, number>();
  const faces: number[] = [];
  for (let at = skin.start; at < skin.start + skin.count; at += 3) {
    const corners = [0, 1, 2].map((corner) => shape.index[at + corner] ?? 0);
    if (!corners.some((vertex) => (length[vertex] ?? 0) > 0.0008)) continue;
    for (const vertex of corners) {
      if (!used.has(vertex)) used.set(vertex, used.size);
      faces.push(used.get(vertex) ?? 0);
    }
  }
  if (!faces.length) return null;
  const size = used.size;
  const layers = layersOf(style);
  const out = { position: new Float32Array(size * layers * 3), normal: new Float32Array(size * layers * 3), uv: new Float32Array(size * layers * 2), fur: new Float32Array(size * layers * 2) };
  const skinIndex = new Uint8Array(size * layers * 4);
  const skinWeight = new Uint8Array(size * layers * 4);
  const index: number[] = [];
  for (let layer = 0; layer < layers; layer += 1) {
    const share = (layer + 1) / layers;
    for (const [vertex, order] of used) {
      const to = layer * size + order;
      const grow = (length[vertex] ?? 0) * share;
      // Barba e cabelo comprido caem com o peso; cabelo curto fica em pé.
      const fall = grow * share * (beardness[vertex] ? 0.9 : Math.min(0.7, Math.max(0, (length[vertex] ?? 0) - 0.035) * 30));
      for (let axis = 0; axis < 3; axis += 1) {
        const normal = normals[vertex * 3 + axis] ?? 0;
        out.position[to * 3 + axis] = (position[vertex * 3 + axis] ?? 0) + normal * grow - (axis === 1 ? fall : 0);
        out.normal[to * 3 + axis] = normal;
      }
      out.uv.set([uv[vertex * 2] ?? 0, uv[vertex * 2 + 1] ?? 0], to * 2);
      out.fur.set([share, beardness[vertex] ?? 0], to * 2);
      skinIndex.set(shape.skinIndex.subarray(vertex * 4, vertex * 4 + 4), to * 4);
      skinWeight.set(shape.skinWeight.subarray(vertex * 4, vertex * 4 + 4), to * 4);
    }
    for (const face of faces) index.push(layer * size + face);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(out.position, 3));
  geometry.setAttribute('normal', new BufferAttribute(out.normal, 3));
  geometry.setAttribute('uv', new BufferAttribute(out.uv, 2));
  geometry.setAttribute('fur', new BufferAttribute(out.fur, 2));
  geometry.setAttribute('skinIndex', new BufferAttribute(skinIndex, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(skinWeight, 4, true));
  geometry.setIndex(index);
  const mesh = new SkinnedMesh(geometry, furMaterial(new CanvasTexture(masks), style, colors));
  mesh.frustumCulled = false;
  mesh.bind(skeleton, new Matrix4());
  return mesh;
}

const toColor = (rgb: Rgb) => new Color(`rgb(${rgb.map((value) => Math.round(value)).join(',')})`);

function furMaterial(masks: CanvasTexture, style: FurStyle, colors: { hair: Rgb; beard: Rgb }): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ map: masks, roughness: 0.75 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.hairColor = { value: toColor(colors.hair) };
    shader.uniforms.beardColor = { value: toColor(colors.beard) };
    shader.uniforms.curl = { value: style.curl };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 fur;\nvarying vec2 vFur;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFur = fur;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vFur;
uniform vec3 hairColor;
uniform vec3 beardColor;
uniform float curl;
float furHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`,
      )
      .replace(
        '#include <map_fragment>',
        `vec4 cover = texture2D(map, vMapUv);
float amount = vFur.y > 0.5 ? cover.g : cover.r;
vec2 spot = vMapUv * mix(900.0, 420.0, curl);
spot += curl * 0.9 * vec2(sin(vFur.x * 7.0 + spot.y * 0.9), cos(vFur.x * 7.0 + spot.x * 0.9));
vec2 cell = floor(spot);
float strand = furHash(cell);
float away = length(fract(spot) - 0.5);
// Cada fio tem a sua altura e afina até a ponta.
if (amount < 0.2 + 0.6 * strand || vFur.x > (0.45 + 0.55 * strand) * smoothstep(0.1, 0.7, amount) || away > 0.75 - 0.4 * vFur.x) discard;
diffuseColor.rgb = (vFur.y > 0.5 ? beardColor : hairColor) * (0.5 + 0.75 * vFur.x) * (0.75 + 0.5 * furHash(cell + 7.0));`,
      );
  };
  return material;
}
