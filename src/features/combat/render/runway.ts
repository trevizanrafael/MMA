import { AdditiveBlending, BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three';
import type { Side } from '../../../domain/fight/ending';
import { paintTexture } from './canvasTexture';

export const RUNWAY = { start: 4.7, end: 13.4, width: 2 };
const LENGTH = RUNWAY.end - RUNWAY.start;
const COLORS: Record<Side, string> = { red: '#ff3a26', blue: '#2f7bff' };
const DOOR = { width: 2.2, height: 2.7 };
const WALL = { width: 6.4, height: 4.5 };

export interface Runway {
  group: Group;
  /** Acende a passarela de um canto; null deixa as duas em descanso. */
  light: (side: Side | null, time: number) => void;
}

const boardTexture = (name: string, color: string) =>
  paintTexture(1024, 256, (context) => {
    context.fillStyle = '#05070a';
    context.fillRect(0, 0, 1024, 256);
    context.fillStyle = color;
    context.fillRect(0, 0, 1024, 12);
    context.fillRect(0, 244, 1024, 12);
    context.fillStyle = '#f2f5ef';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = 'italic 800 190px "Barlow Condensed", sans-serif';
    context.fillText(name.toUpperCase(), 512, 138, 940);
    // Grade fina dos painéis de LED.
    context.fillStyle = 'rgb(0 0 0 / 30%)';
    for (let line = 0; line < 1024; line += 6) context.fillRect(line, 0, 2, 256);
    for (let line = 0; line < 256; line += 6) context.fillRect(0, line, 1024, 2);
  });

const glowTexture = (color: string) =>
  paintTexture(128, 256, (context) => {
    const light = context.createLinearGradient(0, 0, 0, 256);
    light.addColorStop(0, '#10131a');
    light.addColorStop(0.35, color);
    light.addColorStop(1, '#ffffff');
    context.fillStyle = light;
    context.fillRect(0, 0, 128, 256);
  });

/** Névoa na boca do portal. */
const hazeTexture = (color: string) =>
  paintTexture(256, 256, (context) => {
    const cloud = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    cloud.addColorStop(0, color);
    cloud.addColorStop(1, '#000000');
    context.fillStyle = cloud;
    context.fillRect(0, 0, 256, 256);
  });

function buildSide(side: Side, name: string) {
  const group = new Group();
  const color = COLORS[side];
  // Montada ao longo de +x; o canto vermelho é a mesma peça girada.
  group.rotation.y = side === 'red' ? Math.PI : 0;
  const dark = new MeshStandardMaterial({ color: '#12171a', roughness: 0.55, metalness: 0.3 });
  const floor = new Mesh(new BoxGeometry(LENGTH, 1.06, RUNWAY.width), dark);
  floor.position.set((RUNWAY.start + RUNWAY.end) / 2, -0.545, 0);
  floor.receiveShadow = true;
  group.add(floor);
  const strip = new MeshBasicMaterial({ color });
  for (const edge of [-1, 1]) {
    const line = new Mesh(new BoxGeometry(LENGTH - 1, 0.05, 0.05), strip);
    line.position.set((RUNWAY.start + RUNWAY.end) / 2 + 0.5, 0, edge * (RUNWAY.width / 2));
    group.add(line);
  }
  // Parede do portal, em três pedaços em volta da porta.
  const wing = (WALL.width - DOOR.width) / 2;
  for (const edge of [-1, 1]) {
    const post = new Mesh(new BoxGeometry(0.5, WALL.height + 1, wing), dark);
    post.position.set(RUNWAY.end + 0.25, WALL.height / 2 - 0.5, edge * (DOOR.width + wing) / 2);
    const jamb = new Mesh(new BoxGeometry(0.06, DOOR.height, 0.06), strip);
    jamb.position.set(RUNWAY.end - 0.03, DOOR.height / 2, edge * (DOOR.width / 2));
    group.add(post, jamb);
  }
  const lintel = new Mesh(new BoxGeometry(0.5, WALL.height - DOOR.height, DOOR.width), dark);
  lintel.position.set(RUNWAY.end + 0.25, (WALL.height + DOOR.height) / 2, 0);
  const inward = (mesh: Mesh, x: number, y: number) => {
    mesh.position.set(x, y, 0);
    mesh.rotation.y = -Math.PI / 2;
    group.add(mesh);
  };
  const doorway = new MeshBasicMaterial({ map: glowTexture(color) });
  inward(new Mesh(new PlaneGeometry(DOOR.width, DOOR.height), doorway), RUNWAY.end + 0.45, DOOR.height / 2);
  const board = new MeshBasicMaterial({ map: boardTexture(name, color) });
  inward(new Mesh(new PlaneGeometry(WALL.width - 0.6, 1.4), board), RUNWAY.end - 0.03, DOOR.height + 0.95);
  const haze = new MeshBasicMaterial({ map: hazeTexture(color), transparent: true, blending: AdditiveBlending, depthWrite: false });
  const clouds = [0, 1, 2].map((index) => {
    const cloud = new Mesh(new PlaneGeometry(4.6, 2.6), haze);
    inward(cloud, RUNWAY.end - 0.5 - index * 0.7, 0.9);
    return cloud;
  });
  group.add(lintel);
  return { side, group, strip, doorway, board, haze, clouds, base: strip.color.clone() };
}

/** Passarelas que ligam os portais ao octógono, uma por canto, com o nome do atleta no telão. */
export function buildRunways(names: Record<Side, string>): Runway {
  const group = new Group();
  const sides = [buildSide('red', names.red), buildSide('blue', names.blue)];
  group.add(...sides.map((item) => item.group));
  const light: Runway['light'] = (active, time) => {
    for (const { side, strip, doorway, board, haze, clouds, base } of sides) {
      const isOn = side === active;
      const pulse = 0.85 + Math.sin(time * 7) * 0.15;
      strip.color.copy(base).multiplyScalar(isOn ? 1.25 * pulse : 0.22);
      doorway.color.setScalar(isOn ? 1.1 : 0.1);
      board.color.setScalar(isOn ? 1 : 0.16);
      haze.opacity = isOn ? 0.09 : 0;
      clouds.forEach((cloud, index) => {
        cloud.visible = isOn;
        cloud.position.z = Math.sin(time * 0.5 + index * 2) * 0.6;
      });
    }
  };
  light(null, 0);
  return { group, light };
}
