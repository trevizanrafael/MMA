import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, ConeGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, SpotLight, TorusGeometry, Vector3,
} from 'three';
import type { Side } from '../../../domain/fight/ending';
import type { ArenaLook } from '../../orgs/orgTheme';
import { paintTexture } from './canvasTexture';

export interface LightRig {
  group: Group;
  update: (time: number, excitement: number) => void;
  /** Refletor principal, que acompanha a luta. */
  key: SpotLight;
  /** Apaga a casa e põe o canhão num atleta que entra por um lado; null volta à luz da luta. */
  stage: (side: Side | null, x: number) => void;
}

function spot(color: string, power: number, [x, y, z]: readonly [number, number, number], angle: number, hasShadow = false): SpotLight {
  const light = new SpotLight(color, power, 0, angle, 0.55, 2);
  light.position.set(x, y, z);
  light.target.position.set(0, 0.6, 0);
  if (hasShadow) {
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.camera.near = 3;
    light.shadow.camera.far = 16;
    light.shadow.normalBias = 0.055;
    light.shadow.bias = -0.0002;
    light.shadow.radius = 5;
  }
  return light;
}

/** Treliça no teto com refletores e feixes de luz na fumaça. */
function buildTruss({ accent, second }: ArenaLook): { group: Group; beams: Mesh[] } {
  const group = new Group();
  const metal = new MeshStandardMaterial({ color: '#20272a', metalness: 0.7, roughness: 0.4 });
  for (const [radius, height] of [[4.6, 8.2], [8.6, 9.2]] as const) {
    const ring = new Mesh(new TorusGeometry(radius, 0.1, 6, 8), metal);
    ring.rotation.set(Math.PI / 2, 0, Math.PI / 8);
    ring.position.y = height;
    group.add(ring);
  }
  const fade = paintTexture(4, 128, (context) => {
    const light = context.createLinearGradient(0, 0, 0, 128);
    light.addColorStop(0, 'rgb(255 255 255)');
    light.addColorStop(0.5, 'rgb(60 60 60)');
    light.addColorStop(1, 'rgb(0 0 0)');
    context.fillStyle = light;
    context.fillRect(0, 0, 4, 128);
  });
  const beams: Mesh[] = [];
  const lamp = new MeshBasicMaterial({ color: '#ffffff' });
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const isOuter = index % 2 === 0;
    const radius = isOuter ? 8.6 : 4.6;
    const head = new Group();
    head.position.set(Math.sin(angle) * radius, isOuter ? 9 : 8, Math.cos(angle) * radius);
    head.lookAt(new Vector3(isOuter ? Math.sin(angle + 1) * 7 : 0, 0, isOuter ? Math.cos(angle + 1) * 7 : 0));
    const bulb = new Mesh(new BoxGeometry(0.3, 0.3, 0.06), lamp);
    const geometry = new ConeGeometry(isOuter ? 1.1 : 1.5, 9, 24, 1, true).translate(0, -4.5, 0).rotateX(-Math.PI / 2);
    const beam = new Mesh(
      geometry,
      new MeshBasicMaterial({ map: fade, color: isOuter ? (index % 4 === 0 ? accent : second) : '#dfe8ff', transparent: true, opacity: isOuter ? 0.085 : 0.02, blending: AdditiveBlending, depthWrite: false, side: BackSide }),
    );
    head.add(bulb);
    // Feixe só nos refletores de fora: os de dentro deixariam um véu na frente da luta.
    if (isOuter) {
      head.add(beam);
      beams.push(beam);
    }
    group.add(head);
  }
  return { group, beams };
}

export function buildArenaLights(look: ArenaLook): LightRig {
  const group = new Group();
  const { group: truss, beams } = buildTruss(look);
  const key = spot('#fff1de', 330, [1.6, 8.2, 3.4], 0.72, true);
  const rims = [spot('#a8c6ff', 230, [-6.5, 5.6, -5.5], 0.5), spot('#ffe9c4', 130, [6.8, 5.2, -5], 0.5), spot('#ffffff', 60, [-4, 7.5, 6], 0.55)];
  const fill = new HemisphereLight('#9db4d6', '#4a4e4a', 0.85);
  for (const light of [key, ...rims]) group.add(light, light.target);
  group.add(fill, truss);
  const normal = [key, ...rims].map((light) => ({ light, intensity: light.intensity, color: light.color.clone(), position: light.position.clone() }));
  const stage: LightRig['stage'] = (side, x) => {
    for (const { light, intensity, color, position } of normal) {
      light.intensity = intensity;
      light.color.copy(color);
      if (light !== key) {
        light.position.copy(position);
        light.target.position.set(0, 0.6, 0);
      }
    }
    key.angle = side ? 0.17 : 0.72;
    fill.intensity = side ? 0.22 : 0.85;
    if (!side) return;
    const [left, right, front] = rims;
    const sign = Math.sign(x);
    // Contraluz na cor do canto, dos dois lados, desenhando a silhueta.
    for (const [light, z] of [[left, -2.2], [right, 2.2]] as const) {
      if (!light) continue;
      light.color.set(side === 'red' ? '#ff4a30' : '#3f86ff');
      light.intensity = 90;
      light.position.set(x + sign * 2.6, 3, z);
      light.target.position.set(x, 1.2, 0);
    }
    if (front) {
      // Luz baixa de frente, para o rosto não sumir na própria sombra.
      front.intensity = 48;
      front.position.set(x - sign * 4.5, 2.6, 1.4);
      front.target.position.set(x, 1.4, 0);
    }
  };
  return {
    group,
    key,
    stage,
    update: (time, excitement) => {
      beams.forEach((beam, index) => {
        beam.rotation.z = Math.sin(time * 0.4 + index) * 0.1;
        beam.rotation.x = Math.sin(time * (index % 2 === 0 ? 0.5 : 0.2) + index * 1.7) * 0.12 * (1 + excitement);
      });
    },
  };
}

/** Quintal: lâmpadas penduradas num varal e um refletor de obra. */
export function buildYardLights(): LightRig {
  const group = new Group();
  const key = spot('#ffd3a0', 210, [2.4, 6.2, 3.6], 0.85, true);
  const moon = spot('#7f9dff', 120, [-6, 6, -6], 0.6);
  group.add(key, key.target, moon, moon.target, new HemisphereLight('#8a94c8', '#5a4630', 0.65));
  const bulbs: Mesh[] = [];
  const glass = new SphereGeometry(0.06, 10, 8);
  for (const z of [-3.6, 0.4, 4]) {
    for (let index = 0; index <= 12; index += 1) {
      const t = index / 12;
      const bulb = new Mesh(glass, new MeshBasicMaterial({ color: '#ffcf7a' }));
      bulb.position.set((t - 0.5) * 13, 3.7 - Math.sin(t * Math.PI) * 0.7, z);
      bulbs.push(bulb);
      group.add(bulb);
    }
  }
  return {
    group,
    key,
    // No quintal, o refletor de obra só vira para o rosto de quem chega.
    stage: (side, x) => {
      key.target.position.set(x, 0.6, 0);
      if (side) key.position.set(x - Math.sign(x) * 4.6, 4.2, 2.4);
      else key.position.set(2.4, 6.2, 3.6);
    },
    update: (time) => {
      for (const bulb of bulbs) bulb.position.y += Math.sin(time * 1.3 + bulb.position.x) * 0.0006;
    },
  };
}

/** Parte de cima mais clara que a de baixo, para o fundo não ser um preto chapado. */
export function buildDome(top: string, bottom: string): Mesh {
  const geometry = new SphereGeometry(34, 24, 16);
  const sky = new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false });
  const from = new MeshBasicMaterial({ color: bottom }).color;
  const to = new MeshBasicMaterial({ color: top }).color;
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  for (let index = 0; index < position.count; index += 1) {
    from.clone().lerp(to, Math.max(0, position.getY(index) / 34)).toArray(colors, index * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return new Mesh(geometry, sky);
}
