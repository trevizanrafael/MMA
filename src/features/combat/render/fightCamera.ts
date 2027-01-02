import { DirectionalLight, PerspectiveCamera, Vector3 } from 'three';
import type { Combat } from '../../../domain/combat/state';

export type Shot = 'intro' | 'fight' | 'corner' | 'finish' | 'replay' | 'fallen';

/** Abertura vertical normal e a horizontal mínima, em graus. */
const LENS = 34;
const MIN_WIDTH = 32;

/** Câmera de transmissão: de lado para os dois, chegando perto quando a luta esquenta. */
export class FightCamera {
  readonly camera = new PerspectiveCamera(LENS, 16 / 9, 0.1, 80);
  private stretch = 1;
  private angle = 0;
  private readonly target = new Vector3(0, 1.1, 0);
  private distance = 5;
  private height = 1.6;
  private shake = 0;
  /** Zoom seco de um golpaço, de 0 a 1. */
  private zoom = 0;
  private lens = LENS;
  private isCut = false;
  private time = 0;
  /** Direita da tela, no tatame: o que o controle chama de direita. */
  readonly right = new Vector3(1, 0, 0);

  /** `limit` é onde começa a plateia, em metros do centro. */
  constructor(private readonly limit: number) {
    // Luz suave que anda com a câmera: clareia o lado da sombra, como na transmissão.
    const fill = new DirectionalLight('#dfe6f2', 0.55);
    fill.position.set(-0.6, 0.5, 0);
    fill.target.position.set(0, 0, -4);
    this.camera.add(fill, fill.target);
  }

  /** Em tela em pé, abre a lente e recua um pouco para os dois caberem. */
  setAspect(aspect: number) {
    const wide = Math.tan((MIN_WIDTH / 2) * (Math.PI / 180)) / aspect;
    this.camera.aspect = aspect;
    this.lens = Math.max(LENS, (Math.atan(wide) * 360) / Math.PI);
    this.camera.fov = this.lens;
    this.stretch = aspect < 1 ? 1.15 : 1;
    this.camera.updateProjectionMatrix();
  }

  /** Corte seco: a próxima imagem já começa no enquadramento novo, girada em `turn` radianos. */
  cut(turn = 0) {
    this.angle += turn;
    this.isCut = true;
  }

  /** Enquadra um ponto exato, fora das regras da luta: usado nas entradas. */
  frame([x, y, z]: readonly number[], [toX, toY, toZ]: readonly number[], lead: number, dt: number) {
    this.time += dt;
    const { camera } = this;
    const eye = new Vector3(x, y, z);
    const target = new Vector3(toX, toY, toZ);
    const aside = target.clone().sub(eye).cross(camera.up).normalize();
    // Em tela em pé não sobra espaço do lado: o atleta fica no meio.
    target.addScaledVector(aside, camera.aspect < 1 ? 0 : -lead);
    eye.lerp(target, 1 - this.stretch);
    eye.y += Math.sin(this.time * 2.1) * 0.012;
    camera.position.copy(eye);
    camera.lookAt(target);
  }

  /** Tremida em metros e zoom de 0 a 1. */
  kick(force: number, punch = 0) {
    this.shake = Math.min(0.12, Math.max(this.shake, force));
    this.zoom = Math.max(this.zoom, punch);
  }

  /** O quadro fecha num tranco e volta. */
  private punch(dt: number) {
    if (this.zoom === 0) return;
    this.zoom = this.zoom < 0.01 ? 0 : this.zoom * Math.exp(-dt * 6);
    this.camera.fov = this.lens * (1 - 0.13 * this.zoom);
    this.camera.updateProjectionMatrix();
  }

  update(combat: Combat, shot: Shot, dt: number, focus: Vector3 | null, isStill: boolean) {
    const { red, blue, ground, submission, finish } = combat;
    this.time += dt;
    const ease = (rate: number) => (this.isCut ? 1 : 1 - Math.exp(-dt * rate));
    const middle = new Vector3((red.x + blue.x) / 2, 1.12, (red.z + blue.z) / 2);
    const gap = Math.hypot(red.x - blue.x, red.z - blue.z);
    let distance = 3.35 + gap * 0.95;
    let height = 1.5;
    if (gap > 0.3) {
      // Perpendicular à linha dos dois, do lado em que a câmera já está.
      const line = Math.atan2(blue.x - red.x, blue.z - red.z);
      const wanted = [line - Math.PI / 2, line + Math.PI / 2].map((angle) => Math.atan2(Math.sin(angle - this.angle), Math.cos(angle - this.angle)));
      const turn = wanted.reduce((best, angle) => (Math.abs(angle) < Math.abs(best) ? angle : best));
      if (shot === 'fight' || shot === 'corner' || shot === 'intro') this.angle += turn * ease(1.5);
    }
    if (ground && shot === 'fight') {
      middle.y = submission ? 0.45 : 0.66;
      distance = submission ? 2.7 : 3.4;
      height = submission ? 1.0 : 1.45;
      this.angle += dt * (submission ? 0.16 : 0.07);
    }
    if (shot === 'intro') {
      distance = 5.4 - Math.min(1.4, this.time * 0.4);
      height = 2.5 - Math.min(0.9, this.time * 0.3);
    } else if (shot === 'corner') {
      distance = 5.6;
      height = 2.1;
      this.angle += dt * 0.12;
    } else if (shot === 'finish' && focus) {
      middle.lerp(focus, 0.6).setY(1.12);
      distance = 5;
      height = 1.35;
      // Procura o rosto do vencedor, com o adversário ainda no quadro.
      const wanted = finish?.winner ? combat[finish.winner].facing + 0.85 : this.angle;
      const turn = Math.atan2(Math.sin(wanted - this.angle), Math.cos(wanted - this.angle));
      this.angle += turn * ease(isStill ? 60 : 0.9);
    }
    if (shot === 'replay' || shot === 'fallen') {
      // Quem cai precisa continuar no quadro.
      const isFallen = shot === 'fallen';
      middle.y = isFallen ? 0.75 : middle.y;
      distance = (isFallen ? 3.5 : 2.5) + gap * 0.5;
      height = ground ? 0.9 : 1.15;
      this.angle += isStill ? 0 : dt * 0.35;
    }
    distance *= this.stretch;
    this.target.lerp(middle, ease(5));
    this.distance += (distance - this.distance) * ease(2.6);
    this.height += (height - this.height) * ease(2.4);
    this.isCut = false;
    this.camera.position.set(
      this.target.x + Math.sin(this.angle) * this.distance,
      this.height,
      this.target.z + Math.cos(this.angle) * this.distance,
    );
    const radius = Math.hypot(this.camera.position.x, this.camera.position.z);
    if (radius > this.limit) {
      this.camera.position.x *= this.limit / radius;
      this.camera.position.z *= this.limit / radius;
    }
    this.camera.lookAt(this.target);
    this.right.set(Math.cos(this.angle), 0, -Math.sin(this.angle));
    this.shake *= Math.exp(-dt * 9);
    if (!isStill) {
      this.punch(dt);
      this.camera.rotateZ(Math.sin(this.time * 83) * this.shake * 0.4);
      this.camera.position.x += Math.sin(this.time * 71) * this.shake;
      this.camera.position.y += Math.sin(this.time * 97) * this.shake + Math.sin(this.time * 0.9) * 0.008;
    }
  }
}
