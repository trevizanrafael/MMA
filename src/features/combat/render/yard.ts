import { BoxGeometry, CircleGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { createNoise, paintTexture } from './canvasTexture';
import type { Stage } from './octagon';

const dirtTexture = () =>
  paintTexture(1024, 1024, (context) => {
    context.fillStyle = '#6a5238';
    context.fillRect(0, 0, 1024, 1024);
    const noise = createNoise(5);
    for (let spot = 0; spot < 900; spot += 1) {
      const x = noise() * 1024;
      const y = noise() * 1024;
      const isGrass = Math.hypot(x - 512, y - 512) > 300 + noise() * 90;
      const size = 8 + noise() * 46;
      const patch = context.createRadialGradient(x, y, 0, x, y, size);
      const color = isGrass ? '44 66 28' : noise() < 0.5 ? '58 42 26' : '132 106 74';
      patch.addColorStop(0, `rgb(${color} / ${0.25 + noise() * 0.35})`);
      patch.addColorStop(1, `rgb(${color} / 0)`);
      context.fillStyle = patch;
      context.fillRect(x - size, y - size, size * 2, size * 2);
    }
  });

const brickTexture = () => {
  const texture = paintTexture(256, 256, (context) => {
    context.fillStyle = '#8b7f72';
    context.fillRect(0, 0, 256, 256);
    const noise = createNoise(17);
    for (let row = 0; row < 8; row += 1) {
      for (let brick = -1; brick < 4; brick += 1) {
        context.fillStyle = `hsl(${14 + noise() * 8} 45% ${27 + noise() * 12}%)`;
        context.fillRect(brick * 64 + (row % 2) * 32 + 2, row * 32 + 2, 60, 28);
      }
    }
  }, true);
  texture.repeat.set(7, 1.5);
  return texture;
};

/** Fundo de quintal: terra batida, muro de tijolo e um ringue riscado no chão. */
export function buildYard(): Stage {
  const group = new Group();
  const ground = new Mesh(new CircleGeometry(16, 40), new MeshStandardMaterial({ map: dirtTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  const ring = new Mesh(new CylinderGeometry(4.5, 4.5, 0.012, 48, 1, true), new MeshStandardMaterial({ color: '#e8e2d2', roughness: 1 }));
  ring.position.y = 0.006;
  group.add(ground, ring);
  const bricks = new MeshStandardMaterial({ map: brickTexture(), roughness: 0.95 });
  for (const [x, z, turn] of [[0, -8.5, 0], [-9.5, 0, Math.PI / 2], [9.5, 0, -Math.PI / 2], [0, 8.5, Math.PI]] as const) {
    const wall = new Mesh(new PlaneGeometry(20, 3), bricks);
    wall.position.set(x, 1.5, z);
    wall.rotation.y = turn;
    wall.receiveShadow = true;
    const top = new Mesh(new BoxGeometry(20, 0.14, 0.35), new MeshStandardMaterial({ color: '#8d877c', roughness: 0.9 }));
    top.position.set(x, 3.05, z);
    top.rotation.y = turn;
    group.add(wall, top);
  }
  // Portões de ferro por onde os dois entram.
  const iron = new MeshStandardMaterial({ color: '#39424a', roughness: 0.55, metalness: 0.6 });
  const gap = new MeshStandardMaterial({ color: '#0b0d10', roughness: 1 });
  for (const side of [-1, 1]) {
    const opening = new Mesh(new PlaneGeometry(1.7, 2.3), gap);
    opening.position.set(side * 9.47, 1.15, 0);
    opening.rotation.y = -side * (Math.PI / 2);
    const leaf = new Mesh(new BoxGeometry(1.5, 2.2, 0.05), iron);
    leaf.position.set(side * 8.8, 1.12, -1.05);
    leaf.rotation.y = side * 0.35;
    leaf.castShadow = true;
    group.add(opening, leaf);
  }
  return { group, reveal: () => undefined, openGate: () => undefined };
}
