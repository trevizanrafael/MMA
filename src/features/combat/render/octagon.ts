import {
  BoxGeometry, CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3, type PerspectiveCamera,
} from 'three';
import { createNoise, paintTexture } from './canvasTexture';

const RADIUS = 5;
const HEIGHT = 1.75;
const SIDES = 8;
const TURN = Math.PI / SIDES;
const FLOOR_DROP = 1.1;

/** Lona grafite com a marca do jogo, linhas dos cantos e o uso de uma noite de lutas. */
const canvasTexture = () =>
  paintTexture(2048, 2048, (context) => {
    context.fillStyle = '#3a413d';
    context.fillRect(0, 0, 2048, 2048);
    const noise = createNoise(11);
    for (let spot = 0; spot < 260; spot += 1) {
      const x = noise() * 2048;
      const y = noise() * 2048;
      const size = 40 + noise() * 190;
      const stain = context.createRadialGradient(x, y, 0, x, y, size);
      stain.addColorStop(0, `rgb(${noise() < 0.5 ? '28 32 30' : '128 136 130'} / ${0.06 + noise() * 0.09})`);
      stain.addColorStop(1, 'rgb(70 76 72 / 0)');
      context.fillStyle = stain;
      context.fillRect(x - size, y - size, size * 2, size * 2);
    }
    context.translate(1024, 1024);
    context.strokeStyle = '#a3aaa2';
    context.lineWidth = 16;
    context.beginPath();
    context.arc(0, 0, 560, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = '#86b012';
    context.lineWidth = 12;
    context.beginPath();
    context.arc(0, 0, 524, 0, Math.PI * 2);
    context.stroke();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#a3aaa2';
    context.font = 'italic 800 470px "Barlow Condensed", sans-serif';
    context.fillText('MMA', -10, 22);
    context.fillStyle = '#86b012';
    context.transform(1, 0, -0.2, 1, 0, 0);
    context.fillRect(-340, 205, 680, 26);
    context.setTransform(1, 0, 0, 1, 1024, 1024);
    context.font = 'italic 800 96px "Barlow Condensed", sans-serif';
    context.fillStyle = '#1d2320';
    for (let corner = 0; corner < 4; corner += 1) {
      context.rotate(Math.PI / 2);
      context.fillText('CARREIRA DE LUTADOR', 0, 760);
    }
    // Cantos vermelho e azul.
    for (const [side, color] of [[-1, '#7e1a12'], [1, '#153c7c']] as const) {
      context.fillStyle = color;
      context.beginPath();
      context.arc(side * 840, 0, 118, 0, Math.PI * 2);
      context.fill();
    }
  });

/** Tela de losangos da grade. */
const fenceTexture = () => {
  const texture = paintTexture(128, 128, (context) => {
    context.clearRect(0, 0, 128, 128);
    context.strokeStyle = '#1d2320';
    context.lineWidth = 9;
    context.beginPath();
    for (const [x1, y1, x2, y2] of [[0, 64, 64, 0], [64, 0, 128, 64], [128, 64, 64, 128], [64, 128, 0, 64]] as const) {
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
    }
    context.stroke();
  }, true);
  texture.repeat.set(34, 15);
  return texture;
};

export interface Stage {
  group: Group;
  /** Some com o que fica entre a câmera e a luta. */
  reveal: (camera: PerspectiveCamera) => void;
}

export function buildOctagon(): Stage {
  const group = new Group();
  const mat = new Mesh(
    new CircleGeometry(RADIUS + 0.06, SIDES, TURN),
    new MeshStandardMaterial({ map: canvasTexture(), roughness: 0.86 }),
  );
  mat.rotation.x = -Math.PI / 2;
  mat.receiveShadow = true;
  const apron = new Mesh(new CylinderGeometry(RADIUS + 0.75, RADIUS + 0.75, FLOOR_DROP, SIDES, 1, false, TURN), new MeshStandardMaterial({ color: '#101412', roughness: 0.6 }));
  apron.position.y = -FLOOR_DROP / 2 - 0.015;
  group.add(mat, apron);

  const edge = 2 * RADIUS * Math.sin(Math.PI / SIDES);
  const middle = RADIUS * Math.cos(Math.PI / SIDES);
  const fence = fenceTexture();
  const panels = Array.from({ length: SIDES }, (_, index) => {
    const angle = (index / SIDES) * Math.PI * 2;
    const outward = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const panel = new Group();
    panel.position.copy(outward).multiplyScalar(middle);
    panel.rotation.y = angle;
    const wire = new MeshStandardMaterial({ map: fence, transparent: true, side: DoubleSide, metalness: 0.5, roughness: 0.45, depthWrite: false });
    const pad = new MeshStandardMaterial({ color: '#0e1210', roughness: 0.5, transparent: true });
    const stripe = new MeshStandardMaterial({ color: '#c8ff2e', emissive: '#6f9410', emissiveIntensity: 0.9, roughness: 0.5, transparent: true });
    const mesh = new Mesh(new PlaneGeometry(edge, HEIGHT), wire);
    mesh.position.y = HEIGHT / 2;
    const rail = new Mesh(new CylinderGeometry(0.075, 0.075, edge, 12), pad);
    rail.rotation.z = Math.PI / 2;
    rail.position.y = HEIGHT;
    const line = new Mesh(new BoxGeometry(edge, 0.022, 0.02), stripe);
    line.position.set(0, HEIGHT - 0.1, -0.05);
    const skirt = new Mesh(new BoxGeometry(edge, 0.16, 0.07), pad);
    skirt.position.y = 0.08;
    const post = new Mesh(new CylinderGeometry(0.11, 0.11, HEIGHT + 0.14, 14), pad);
    post.position.set(edge / 2, HEIGHT / 2, 0);
    panel.add(mesh, rail, line, skirt, post);
    group.add(panel);
    return { outward, materials: [wire, pad, stripe] };
  });

  return {
    group,
    reveal: (camera) => {
      const distance = Math.hypot(camera.position.x, camera.position.z);
      for (const { outward, materials } of panels) {
        const facing = (outward.x * camera.position.x + outward.z * camera.position.z) / Math.max(distance, 0.01);
        // O painel do lado da câmera vira só uma sombra leve quando ela fica fora da grade.
        const goal = distance > middle - 0.7 && facing > 0.3 ? 0 : 1;
        for (const material of materials) {
          material.opacity += (goal - material.opacity) * 0.2;
          material.visible = material.opacity > 0.03;
        }
      }
    },
  };
}
