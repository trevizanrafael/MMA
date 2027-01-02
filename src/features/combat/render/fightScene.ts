import { ACESFilmicToneMapping, Fog, PCFShadowMap, Scene, Vector2, Vector3, WebGLRenderer, type Material, Mesh, Texture } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { other, type Combat, type CombatEvent } from '../../../domain/combat/state';
import type { Side } from '../../../domain/fight/ending';
import { FighterAnimator, type Mood } from './animator';
import { ARENA_CROWD, buildCrowd, YARD_CROWD, type Crowd } from './crowd';
import { Effects } from './effects';
import { FightCamera, type Shot } from './fightCamera';
import { createFighter, type FighterLook, type FighterModel } from './fighterModel';
import { buildArenaLights, buildDome, buildYardLights, type LightRig } from './lights';
import { buildOctagon, type Stage } from './octagon';
import { Referee, REFEREE_LOOK } from './referee';
import { buildYard } from './yard';

export type Venue = 'arena' | 'yard';
export type Quality = 'high' | 'low';
interface SceneSetup {
  canvas: HTMLCanvasElement;
  looks: Record<Side, FighterLook>;
  combat: Combat;
  venue: Venue;
  quality: Quality;
  isStill: boolean;
}

/** Tudo o que aparece na tela da luta. Lê o estado do motor e nunca o altera. */
export class FightScene {
  private readonly renderer: WebGLRenderer;
  private composer: EffectComposer | null;
  private readonly scene = new Scene();
  readonly view: FightCamera;
  private readonly effects = new Effects();
  private readonly fighters: Record<Side, FighterAnimator>;
  private readonly referee: Referee | null;
  private readonly models: FighterModel[];
  private readonly stage: Stage;
  private readonly crowd: Crowd;
  private readonly lights: LightRig;
  private readonly isStill: boolean;
  private time = 0;
  private excitement = 0.2;

  static async create(setup: SceneSetup): Promise<FightScene> {
    // No quintal não tem árbitro.
    const referee = setup.venue === 'arena' ? createFighter(REFEREE_LOOK) : null;
    const [red, blue, third] = await Promise.all([createFighter(setup.looks.red), createFighter(setup.looks.blue), referee]);
    return new FightScene(setup, { red, blue }, third && new Referee(third));
  }

  private constructor({ canvas, combat, venue, quality, isStill }: SceneSetup, models: Record<Side, FighterModel>, referee: Referee | null) {
    this.referee = referee;
    const isHigh = quality === 'high';
    this.isStill = isStill;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isHigh ? 2 : 1.25));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    const isArena = venue === 'arena';
    this.stage = isArena ? buildOctagon() : buildYard();
    const seats = isArena ? ARENA_CROWD : YARD_CROWD;
    this.crowd = buildCrowd(seats);
    this.view = new FightCamera(seats.first - 0.5);
    this.lights = isArena ? buildArenaLights() : buildYardLights();
    this.scene.fog = new Fog(isArena ? '#0b1014' : '#131a33', 11, 30);
    this.scene.add(buildDome(isArena ? '#05070a' : '#0c1330', isArena ? '#0d1418' : '#2b3050'), this.stage.group, this.crowd.group, this.lights.group, this.effects.group);
    this.models = [models.red, models.blue, ...(referee ? [referee.model] : [])];
    this.fighters = { red: new FighterAnimator(models.red, 'red', combat.red), blue: new FighterAnimator(models.blue, 'blue', combat.blue) };
    this.scene.add(...this.models.map(({ root }) => root), this.view.camera);
    referee?.place(combat, this.view.camera.position);
    this.composer = isHigh ? this.createComposer() : null;
  }

  private createComposer(): EffectComposer {
    const composer = new EffectComposer(this.renderer);
    composer.renderTarget1.samples = 4;
    composer.renderTarget2.samples = 4;
    composer.addPass(new RenderPass(this.scene, this.view.camera));
    composer.addPass(new UnrealBloomPass(new Vector2(256, 256), 0.22, 0.5, 1));
    composer.addPass(new OutputPass());
    return composer;
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height, false);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    this.composer?.setSize(width, height);
    this.view.setAspect(width / Math.max(height, 1));
  }

  /** Abre mão do acabamento para manter a luta fluida. */
  simplify() {
    const ratio = this.renderer.getPixelRatio();
    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
      this.renderer.setPixelRatio(Math.min(ratio, 1.25));
    } else if (ratio > 0.6) this.renderer.setPixelRatio(ratio * 0.75);
  }

  /** Volta aos cantos sem atravessar o octógono andando. */
  resetPlaces(combat: Combat) {
    this.fighters.red.place(combat.red);
    this.fighters.blue.place(combat.blue);
    this.referee?.place(combat, this.view.camera.position);
  }

  /** Adianta os corpos sem desenhar, para um corte de cena já começar na pose certa. */
  settle(combat: Combat, moods: Record<Side, Mood>, seconds: number) {
    for (let time = 0; time < seconds; time += 1 / 30) {
      this.fighters.red.update(combat, this.fighters.blue, moods.red, 1 / 30);
      this.fighters.blue.update(combat, this.fighters.red, moods.blue, 1 / 30);
      this.referee?.update(combat, moods, this.view.camera.position, 1 / 30);
    }
  }

  show(event: CombatEvent) {
    this.fighters.red.react(event);
    this.fighters.blue.react(event);
    if (event.type === 'knockdown' || event.type === 'finish') {
      this.excitement = 1;
      this.view.kick(0.06);
    } else if (event.type === 'takedown' || event.type === 'reversal' || event.type === 'rocked') {
      this.excitement = Math.max(this.excitement, 0.75);
      this.view.kick(0.03);
    }
    if (event.type !== 'hit') return;
    const attacker = this.fighters[event.by];
    const target = this.fighters[other(event.by)];
    const at = target.points[event.part].clone();
    const from = attacker.model.root.position;
    const direction = at.clone().sub(from).setY(0).normalize();
    at.addScaledVector(direction, -0.1);
    const force = event.damage / 5;
    this.view.kick(event.isHeavy ? 0.035 : force * 0.008);
    if (event.isBlocked) return;
    this.effects.burst('sweat', at, direction, force);
    if (event.part === 'head' && event.isHeavy) this.effects.burst('blood', at, direction, force * 0.6);
    if (event.isHeavy) this.effects.shine(at, force);
    this.excitement = Math.max(this.excitement, Math.min(0.9, 0.25 + force * 0.3));
  }

  /** `seconds` é o tempo mostrado; na câmera lenta, menor que o real. */
  render(combat: Combat, moods: Record<Side, Mood>, shot: Shot, seconds: number) {
    this.time += seconds;
    this.excitement += (0.18 - this.excitement) * (1 - Math.exp(-seconds * 0.5));
    this.fighters.red.update(combat, this.fighters.blue, moods.red, seconds);
    this.fighters.blue.update(combat, this.fighters.red, moods.blue, seconds);
    this.referee?.update(combat, moods, this.view.camera.position, seconds);
    for (const side of ['red', 'blue'] as const) {
      // Suor: quanto mais cansado, mais a pele brilha.
      const { skin } = this.fighters[side].model;
      skin.roughness = 0.54 - (1 - combat[side].wind / 100) * 0.35;
    }
    const winner = combat.finish?.winner;
    const focus = winner ? this.fighters[winner].model.root.position : null;
    this.view.update(combat, shot, seconds, focus ? new Vector3().copy(focus) : null, this.isStill);
    this.follow(combat);
    this.stage.reveal(this.view.camera);
    this.crowd.update(this.time, this.isStill ? 0 : this.excitement);
    if (!this.isStill) this.lights.update(this.time, this.excitement);
    this.effects.update(seconds);
    if (this.composer) this.composer.render(seconds);
    else this.renderer.render(this.scene, this.view.camera);
  }

  /** O canhão de luz segue o meio da luta. */
  private follow({ red, blue }: Combat) {
    const { target, position } = this.lights.key;
    const x = (red.x + blue.x) / 2;
    const z = (red.z + blue.z) / 2;
    position.x += x - target.position.x;
    position.z += z - target.position.z;
    target.position.set(x, 0.6, z);
  }

  dispose() {
    for (const model of this.models) model.dispose();
    this.scene.traverse((item) => {
      if (!(item instanceof Mesh)) return;
      const mesh = item as Mesh;
      mesh.geometry.dispose();
      for (const material of ([] as Material[]).concat(mesh.material)) {
        const { map } = material as Material & { map?: Texture | null };
        map?.dispose();
        material.dispose();
      }
    });
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
