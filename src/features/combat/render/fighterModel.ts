import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Skeleton,
  SkinnedMesh,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  Vector3,
  type Material,
} from 'three';
import { BONES, loadBody, shapeBody, type BodySex, type BodyShape, type BoneName } from './bodyData';
import { eyeTexture, shortsTexture, uniformTexture } from './clothTexture';
import { loadImage, paintSkin, type Grooming } from './skinTexture';

export interface FighterLook extends Grooming {
  sex: BodySex;
  /** Sem valor, roupa de luta. */
  outfit?: 'referee';
  /** Formas do corpo e do rosto; ver scripts/fighters3d/bake.py. */
  morphs: Record<string, number>;
  /** Cabelo em mechas; null fica só com o cabelo rente pintado. */
  hair: string | null;
  height: number;
  shorts: string;
  trim: string;
  gloves: string;
}

export interface FighterModel {
  root: Group;
  bones: Record<BoneName, Bone>;
  /** Posição de cada osso em repouso, no espaço do lutador. */
  rest: Record<BoneName, Vector3>;
  skin: MeshPhysicalMaterial;
  dispose: () => void;
}

function geometryOf(shape: BodyShape): BufferGeometry {
  const { position, relief, index, weld } = shape;
  const sums = new Float32Array((Math.max(...sample(weld)) + 1) * 3);
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  for (let at = 0; at < index.length; at += 3) {
    const corners = [index[at] ?? 0, index[at + 1] ?? 0, index[at + 2] ?? 0] as const;
    a.fromArray(relief, corners[0] * 3);
    b.fromArray(relief, corners[1] * 3).sub(a);
    c.fromArray(relief, corners[2] * 3).sub(a);
    b.cross(c);
    for (const corner of corners) {
      const place = (weld[corner] ?? 0) * 3;
      sums[place] = (sums[place] ?? 0) + b.x;
      sums[place + 1] = (sums[place + 1] ?? 0) + b.y;
      sums[place + 2] = (sums[place + 2] ?? 0) + b.z;
    }
  }
  const normals = new Float32Array(position.length);
  weld.forEach((point, vertex) => a.fromArray(sums, point * 3).normalize().toArray(normals, vertex * 3));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(shape.uv, 2));
  geometry.setAttribute('skinIndex', new BufferAttribute(shape.skinIndex, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(shape.skinWeight, 4, true));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}
/** Maior valor sem estourar a pilha de argumentos. */
const sample = (values: Uint32Array) => [values.reduce((top, value) => Math.max(top, value), 0)];

function skeletonOf({ joints, parents }: BodyShape) {
  const rest = {} as Record<BoneName, Vector3>;
  const bones = {} as Record<BoneName, Bone>;
  const list = BONES.map((name, index) => {
    const bone = new Bone();
    bone.name = name;
    rest[name] = new Vector3().fromArray(joints, index * 3);
    bones[name] = bone;
    const parent = BONES[parents[index] ?? -1];
    bone.position.copy(rest[name]);
    if (parent) {
      bone.position.sub(rest[parent]);
      bones[parent].add(bone);
    }
    return bone;
  });
  const inverses = BONES.map((name) => new Matrix4().makeTranslation(rest[name].clone().negate()));
  return { rest, bones, skeleton: new Skeleton(list, inverses) };
}

const textureOf = (source: HTMLCanvasElement | HTMLImageElement) => {
  const texture = source instanceof HTMLCanvasElement ? new CanvasTexture(source) : new Texture(source);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};

function addEyes(head: Bone, shape: BodyShape, resources: Set<{ dispose: () => void }>) {
  const [x, y, z, radius] = shape.eye;
  const geometry = new SphereGeometry(radius, 20, 14);
  const material = new MeshPhysicalMaterial({ map: textureOf(eyeTexture()), roughness: 0.12, clearcoat: 1 });
  resources.add(geometry).add(material);
  const center = new Vector3().fromArray(shape.joints, BONES.indexOf('head') * 3);
  for (const side of [-1, 1]) {
    const eye = new Mesh(geometry, material);
    eye.position.set(side * x, y, z).sub(center);
    // A íris fica no meio da textura, que o three.js põe no lado +X da esfera.
    eye.rotation.y = -Math.PI / 2;
    head.add(eye);
  }
}

export async function createFighter(look: FighterLook): Promise<FighterModel> {
  const [buffer, skinImage, hairImage] = await Promise.all([
    loadBody(look.sex),
    paintSkin(look.sex, look),
    look.hair ? loadImage(`${look.hair}.webp`) : null,
  ]);
  const shape = shapeBody(buffer, look.sex, look.morphs);
  const geometry = geometryOf(shape);
  const resources = new Set<{ dispose: () => void }>([geometry]);
  const skin = new MeshPhysicalMaterial({
    map: textureOf(skinImage),
    roughness: 0.52,
    clearcoat: 0.18,
    clearcoatRoughness: 0.45,
    sheen: 0.35,
    sheenRoughness: 0.5,
    sheenColor: new Color('#ff9a7a'),
  });
  const shorts = new MeshStandardMaterial({ map: textureOf(shortsTexture(look.shorts, look.trim)), roughness: 0.72, side: DoubleSide });
  const top = new MeshStandardMaterial(look.outfit ? { map: textureOf(uniformTexture()), roughness: 0.8, side: DoubleSide } : { color: look.shorts, roughness: 0.7, side: DoubleSide });
  const gloves = new MeshPhysicalMaterial({ color: look.gloves, roughness: 0.38, clearcoat: 0.35 });
  const materials: Material[] = [skin, shorts, gloves, top];
  for (const { name, start, count } of shape.groups) {
    if (name === 'skin' || (name === 'skin:under' && !look.outfit)) geometry.addGroup(start, count, 0);
    else if (name === 'uniform') {
      if (look.outfit === 'referee') geometry.addGroup(start, count, 3);
    } else if (look.outfit === 'referee' && !name.startsWith('hair:')) continue;
    else if (name === 'shorts') geometry.addGroup(start, count, 1);
    else if (name === 'top') geometry.addGroup(start, count, 3);
    else if (name === 'gloves') geometry.addGroup(start, count, 2);
    else if (name === `hair:${look.hair}` && hairImage) {
      materials.push(
        new MeshStandardMaterial({ map: textureOf(hairImage), color: new Color(`rgb(${look.hairColor.map((value) => Math.min(255, Math.round(value * 1.7))).join(',')})`), alphaTest: 0.35, side: DoubleSide, roughness: 0.6 }),
      );
      geometry.addGroup(start, count, 4);
    }
  }
  const { rest, bones, skeleton } = skeletonOf(shape);
  const mesh = new SkinnedMesh(geometry, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const root = new Group();
  root.add(bones.pelvis, mesh);
  mesh.bind(skeleton, new Matrix4());
  addEyes(bones.head, shape, resources);
  const natural = shape.position.reduce((top, value, place) => (place % 3 === 1 ? Math.max(top, value) : top), 0);
  root.scale.setScalar(look.height / Math.min(natural, 1.95));
  for (const material of materials) resources.add(material);
  return {
    root,
    bones,
    rest,
    skin,
    dispose: () => {
      skeleton.dispose();
      for (const resource of resources) {
        if (resource instanceof MeshStandardMaterial) resource.map?.dispose();
        resource.dispose();
      }
    },
  };
}
