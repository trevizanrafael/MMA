import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, Points, PointsMaterial,
} from 'three';
import { createNoise, paintTexture } from './canvasTexture';

/** Quatro torcedores na penumbra, fora de foco, com um fio de luz nos ombros. Um por quarto da textura. */
const fansTexture = () =>
  paintTexture(512, 192, (context) => {
    for (let fan = 0; fan < 4; fan += 1) {
      const x = fan * 128 + 64;
      const body = new Path2D();
      body.ellipse(x, 62, 16, 20, 0, 0, Math.PI * 2);
      body.moveTo(x - 40, 192);
      body.bezierCurveTo(x - 42, 98, x - 26, 92, x - 7, 88);
      body.lineTo(x + 7, 88);
      body.bezierCurveTo(x + 26, 92, x + 42, 98, x + 40, 192);
      const arms = new Path2D();
      if (fan === 1 || fan === 3) {
        arms.moveTo(x - 32, 112);
        arms.lineTo(x - 44, 66);
        arms.lineTo(x - 30, 24);
      }
      if (fan === 3) {
        arms.moveTo(x + 32, 112);
        arms.lineTo(x + 44, 66);
        arms.lineTo(x + 32, 24);
      }
      const light = context.createLinearGradient(0, 24, 0, 192);
      light.addColorStop(0, '#d8d8d8');
      light.addColorStop(0.28, '#9a9a9a');
      light.addColorStop(0.5, '#6c6c6c');
      light.addColorStop(1, '#2e2e2e');
      context.filter = 'blur(2.5px)';
      context.fillStyle = context.strokeStyle = light;
      context.lineWidth = 13;
      context.lineCap = context.lineJoin = 'round';
      context.stroke(arms);
      context.fill(body);
      context.filter = 'blur(5px)';
      context.fillStyle = 'rgb(0 0 0 / 55%)';
      context.fillRect(x - 24, 86, 48, 12);
    }
  });

export interface Crowd {
  group: Group;
  /** `excitement` de 0 a 1 faz a arquibancada pular. */
  update: (time: number, excitement: number) => void;
  /** Luz da plateia, de 0 a 1. */
  light: (level: number) => void;
}

interface CrowdShape {
  rows: number;
  first: number;
  gap: number;
  rise: number;
  floor: number;
  brightness: number;
  /** Meia largura do corredor das entradas, e de onde ele se abre para o portal. */
  aisle: number;
  portal: number;
}
export const ARENA_CROWD: CrowdShape = { rows: 15, first: 7.6, gap: 0.95, rise: 0.42, floor: -1.05, brightness: 0.085, aisle: 1.5, portal: 9.8 };
export const YARD_CROWD: CrowdShape = { rows: 2, first: 6.6, gap: 0.7, rise: 0.12, floor: 0, brightness: 0.13, aisle: 1.2, portal: 99 };

export function buildCrowd({ rows, first, gap, rise, floor, brightness, aisle, portal }: CrowdShape): Crowd {
  const noise = createNoise(29);
  const group = new Group();
  const texture = fansTexture();
  const spots: { x: number; y: number; z: number; angle: number; size: number; shade: Color; kind: number; beat: number }[] = [];
  for (let row = 0; row < rows; row += 1) {
    const radius = first + row * gap;
    const count = Math.floor((Math.PI * 2 * radius) / 0.62);
    for (let seat = 0; seat < count; seat += 1) {
      if (noise() < 0.07) continue;
      const angle = ((seat + noise() * 0.5) / count) * Math.PI * 2;
      const away = Math.abs(Math.cos(angle) * radius);
      if (away < (Math.abs(Math.sin(angle) * radius) > portal ? 3.6 : aisle)) continue;
      const shade = new Color().setHSL(noise() < 0.6 ? 0.06 + noise() * 0.06 : 0.55 + noise() * 0.1, 0.12 + noise() * 0.3, brightness * (0.35 + noise() * 0.65) * (1 - row / (rows * 1.5)));
      spots.push({ x: Math.sin(angle) * radius, y: floor + row * rise, z: Math.cos(angle) * radius, angle, size: 1.25 + noise() * 0.25, shade, kind: Math.floor(noise() * 4), beat: noise() * 6.28 });
    }
  }
  const dummy = new Object3D();
  const meshes = [0, 1, 2, 3].map((kind) => {
    const fans = spots.filter((spot) => spot.kind === kind);
    const geometry = new PlaneGeometry(0.85, 1.28).translate(0, 0.64, 0);
    const uv = geometry.getAttribute('uv');
    for (let corner = 0; corner < uv.count; corner += 1) uv.setX(corner, (uv.getX(corner) + kind) / 4);
    const mesh = new InstancedMesh(geometry, new MeshBasicMaterial({ map: texture, alphaTest: 0.22, transparent: true, side: DoubleSide }), fans.length);
    fans.forEach((fan, index) => mesh.setColorAt(index, fan.shade));
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, fans };
  });

  // Celulares filmando a luta.
  const phones = spots.filter((_, index) => index % 17 === 0);
  const lights = new BufferGeometry();
  lights.setAttribute('position', new Float32BufferAttribute(phones.flatMap(({ x, y, z }) => [x * 0.985, y + 0.95, z * 0.985]), 3));
  const glow = new PointsMaterial({ color: '#dfe9ff', size: 0.06, transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false });
  group.add(new Points(lights, glow));

  let last = -1;
  const update = (time: number, excitement: number) => {
    // A torcida não precisa de mais de 20 quadros por segundo.
    if (time - last < 0.05) return;
    last = time;
    glow.opacity = 0.55 + Math.sin(time * 3) * 0.15 + excitement * 0.3;
    for (const { mesh, fans } of meshes) {
      fans.forEach(({ x, y, z, angle, size, beat }, index) => {
        const jump = Math.max(0, Math.sin(time * (4 + (beat % 2)) + beat)) * (0.03 + excitement * 0.22);
        dummy.position.set(x, y + jump, z);
        dummy.rotation.y = angle + Math.PI;
        dummy.scale.setScalar(size);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  update(0, 0);
  const light = (level: number) => {
    for (const { mesh } of meshes) mesh.material.color.setScalar(level);
  };
  return { group, update, light };
}
