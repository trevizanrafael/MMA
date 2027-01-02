import { CatmullRomCurve3, Color, Group, Mesh, MeshStandardMaterial, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BodyShape } from './bodyData';
import type { Rgb } from './skinTexture';

const TURNS = 11;
const RINGS = 88;
const SIDES = 9;

const hairMaterial = (color: Rgb) => new MeshStandardMaterial({ color: new Color(`rgb(${color.map((value) => Math.round(value)).join(',')})`), roughness: 0.6 });

/** Coque no alto da cabeça: cachos presos num nó. */
export function createBun({ eye }: BodyShape, head: Vector3, color: Rgb): Mesh {
  const geometry = new SphereGeometry(0.046, 26, 20);
  const { position } = geometry.attributes;
  for (let vertex = 0; position && vertex < position.count; vertex += 1) {
    const [x, y, z] = [position.getX(vertex), position.getY(vertex), position.getZ(vertex)];
    const curl = 1 + 0.13 * Math.sin(x * 210 + y * 90) * Math.cos(z * 190 - y * 130) + 0.06 * Math.sin(y * 400 + x * 300);
    position.setXYZ(vertex, x * curl * 1.1, y * curl * 0.85, z * curl);
  }
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, hairMaterial(color));
  mesh.position.set(0, eye[1] + 0.135, eye[2] - 0.135).sub(head);
  mesh.castShadow = true;
  return mesh;
}

/** Dreads: cordões curtos que nascem por toda a cabeça e caem para fora. */
export function createLocks({ eye }: BodyShape, head: Vector3, length: number, color: Rgb): Mesh {
  const center = new Vector3(0, eye[1] + 0.03, eye[2] - 0.088);
  const count = 74;
  const cords = Array.from({ length: count }, (_, index) => {
    // Espiral que espalha as raízes por igual, da coroa até pouco acima das orelhas.
    const up = 1 - ((index + 0.5) / count) * 0.72;
    const turn = index * 2.39996;
    const flat = Math.sqrt(1 - up * up);
    const out = new Vector3(Math.sin(turn) * flat, up, Math.cos(turn) * flat);
    const root = out.clone().multiply(new Vector3(0.077, 0.1, 0.098));
    const wild = Math.sin(index * 12.9898) * 0.5 + 0.5;
    // Na testa, o cordão é mais curto para não tampar os olhos.
    const reach = length * (0.75 + wild * 0.4) * (out.z > 0.5 ? 0.6 : 1);
    const side = new Vector3(out.x, 0, out.z).normalize();
    const path = new CatmullRomCurve3([
      root.clone().multiplyScalar(0.96),
      root.clone().addScaledVector(out, 0.016),
      root.clone().addScaledVector(side, 0.026).add(new Vector3(0, -reach * 0.4 + up * 0.012, 0)),
      root.clone().addScaledVector(side, 0.024 + wild * 0.008).add(new Vector3((wild - 0.5) * 0.02, -reach, 0)),
    ]);
    return new TubeGeometry(path, 9, 0.0058, 6);
  });
  const geometry = mergeGeometries(cords);
  for (const cord of cords) cord.dispose();
  const mesh = new Mesh(geometry, hairMaterial(color));
  mesh.position.copy(center).sub(head);
  mesh.castShadow = true;
  return mesh;
}

/** Uma ou duas tranças de luta, da nuca para as costas, no espaço do osso da cabeça. */
export function createBraids(shape: BodyShape, head: Vector3, count: 1 | 2, color: Rgb): { group: Group; meshes: Mesh[] } {
  const [, eyeY, eyeZ] = shape.eye;
  const group = new Group();
  const material = hairMaterial(color);
  const meshes = (count === 1 ? [0] : [-1, 1]).map((side) => {
    const at = (x: number, y: number, z: number) => new Vector3(side * x, eyeY + y, eyeZ + z).sub(head);
    const path = new CatmullRomCurve3([at(0.03, 0.0, -0.165), at(0.036, -0.055, -0.168), at(0.045, -0.13, -0.158), at(0.054, -0.22, -0.172), at(0.058, -0.3, -0.18)]);
    const geometry = new TubeGeometry(path, RINGS, 1, SIDES);
    const { position } = geometry.attributes;
    const center = new Vector3();
    const point = new Vector3();
    for (let vertex = 0; position && vertex < position.count; vertex += 1) {
      const along = Math.floor(vertex / (SIDES + 1)) / RINGS;
      const turn = ((vertex % (SIDES + 1)) / SIDES) * Math.PI * 2;
      path.getPointAt(along, center);
      // Gomos alternados dos dois lados, afinando até a ponta amarrada.
      const bulge = 0.72 + 0.28 * Math.abs(Math.sin(along * TURNS * Math.PI + Math.sign(Math.sin(turn)) * 0.8));
      const radius = (count === 1 ? 0.019 : 0.015) * bulge * (1 - 0.55 * along) * (along > 0.97 ? 0.4 : 1);
      point.fromBufferAttribute(position, vertex).sub(center).multiplyScalar(radius).add(center);
      position.setXYZ(vertex, point.x, point.y, point.z);
    }
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  });
  return { group, meshes };
}
