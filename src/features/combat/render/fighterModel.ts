import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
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
import { createBelt } from './beltModel';
import { BONES, loadBody, shapeBody, type BodySex, type BodyShape, type BoneName } from './bodyData';
import { createBraids, createBun, createLocks } from './braids';
import { createFur, type FurStyle } from './furShell';
import { createHair, type HairHeader } from './hairModel';
import { loadModel } from './modelFile';
import { smoothNormals } from './normals';
import { eyeTexture, shortsTexture, uniformTexture } from './clothTexture';
import { Wounds } from './wounds';
import { loadImage, paintSkin, type Grooming } from './skinTexture';

export interface FighterLook extends Grooming {
  sex: BodySex;
  /** Sem valor, roupa de luta. */
  outfit?: 'referee';
  /** Formas do corpo e do rosto; ver scripts/fighters3d/bake.py. */
  morphs: Record<string, number>;
  /** Cabelo em mechas; null fica só com o cabelo rente pintado. */
  hair: string | null;
  /** Altura em que as mechas são aparadas, em metros a partir da base do crânio. */
  hairCut?: number;
  /** Ondulação das mechas, em metros. */
  hairWave?: number;
  /** Tranças de luta caindo da nuca. */
  braids?: 1 | 2;
  /** Coque no alto da cabeça. */
  bun?: boolean;
  /** Comprimento dos dreads, em metros. */
  locks?: number;
  /** Volume do cabelo curto e da barba. */
  fur?: FurStyle;
  /** Cor da íris; sem valor, castanha. */
  eyes?: string;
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
  wounds: Wounds;
  addBelt: (image: HTMLImageElement) => Mesh;
  dispose: () => void;
}

function geometryOf(shape: BodyShape, normals: Float32Array): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(shape.position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new BufferAttribute(shape.uv, 2));
  geometry.setAttribute('skinIndex', new BufferAttribute(shape.skinIndex, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(shape.skinWeight, 4, true));
  geometry.setIndex(new BufferAttribute(shape.index, 1));
  return geometry;
}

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

function addEyes(head: Bone, shape: BodyShape, color: string | undefined, resources: Set<{ dispose: () => void }>) {
  const [x, y, z, radius] = shape.eye;
  const geometry = new SphereGeometry(radius, 20, 14);
  const material = new MeshPhysicalMaterial({ map: textureOf(eyeTexture(color)), roughness: 0.12, clearcoat: 1 });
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
  const [body, painted, hairFile, hairImage] = await Promise.all([
    loadBody(look.sex),
    paintSkin(look.sex, look),
    look.hair ? loadModel<HairHeader>(look.hair) : null,
    look.hair ? loadImage(`${look.hair}.webp`) : null,
  ]);
  const shape = shapeBody(body, look.sex, look.morphs);
  const normals = smoothNormals(shape.relief, shape.index, shape.weld);
  const geometry = geometryOf(shape, normals);
  const resources = new Set<{ dispose: () => void }>([geometry]);
  const skin = new MeshPhysicalMaterial({
    map: textureOf(painted.skin),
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
    } else if (look.outfit === 'referee') continue;
    else if (name === 'shorts') geometry.addGroup(start, count, 1);
    else if (name === 'top') geometry.addGroup(start, count, 3);
    else if (name === 'gloves') geometry.addGroup(start, count, 2);
  }
  const { rest, bones, skeleton } = skeletonOf(shape);
  const wounds = new Wounds(skin, shape, rest);
  const mesh = new SkinnedMesh(geometry, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const root = new Group();
  root.add(bones.pelvis, mesh);
  mesh.bind(skeleton, new Matrix4());
  addEyes(bones.head, shape, look.eyes, resources);
  const extras: Mesh[] = [];
  if (hairFile && hairImage) extras.push(createHair(hairFile, shape, textureOf(hairImage), look));
  if (extras[0]) bones.head.add(extras[0]);
  if (look.braids) {
    const { group, meshes } = createBraids(shape, rest.head, look.braids, look.hairColor);
    bones.head.add(group);
    extras.push(...meshes);
  }
  for (const piece of [look.bun && createBun(shape, rest.head, look.hairColor), look.locks && createLocks(shape, rest.head, look.locks, look.hairColor)]) {
    if (!piece) continue;
    bones.head.add(piece);
    extras.push(piece);
  }
  const fur = look.fur && createFur(shape, normals, painted.masks, look.fur, { hair: look.hairColor, beard: look.beardColor ?? look.hairColor }, skeleton);
  if (fur) extras.push(fur);
  if (fur) root.add(fur);
  for (const { geometry: shell, material } of extras) resources.add(shell).add(material as Material);
  const natural = shape.position.reduce((top, value, place) => (place % 3 === 1 ? Math.max(top, value) : top), 0);
  root.scale.setScalar(look.height / Math.min(natural, 1.95));
  for (const material of materials) resources.add(material);
  return {
    root,
    bones,
    rest,
    skin,
    wounds,
    addBelt: (image) => {
      const belt = createBelt(shape, rest.pelvis, image);
      bones.pelvis.add(belt);
      resources.add(belt.geometry).add(belt.material as Material);
      return belt;
    },
    dispose: () => {
      skeleton.dispose();
      for (const resource of resources) {
        if (resource instanceof MeshStandardMaterial) resource.map?.dispose();
        resource.dispose();
      }
    },
  };
}
