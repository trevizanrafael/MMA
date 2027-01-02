import { Quaternion, Vector3 } from 'three';
import { other, type Combat } from '../../../domain/combat/state';
import type { Side } from '../../../domain/fight/ending';
import type { Mood } from './animator';
import type { FighterLook, FighterModel } from './fighterModel';
import { Footwork } from './footwork';
import { blend, clamp, REST, type Pose } from './pose';
import { applyPose } from './skeletonPose';

const UP = new Vector3(0, 1, 0);
const TOP_SPEED = 3.4;
/** Distância mínima dos lutadores e máxima do centro, em metros. */
const CLEARANCE = 0.95;
const LIMIT = 4.2;
/** Desvio da linha da câmera, para não ficar escondido atrás dos dois. */
const OFF_AXIS = 0.62;
const WAVE_SECONDS = 2.6;

/** De olho na luta, pronto para entrar. */
const WATCH: Pose = {
  ...REST,
  hips: [0, 0.84, -0.03], hipsTurn: [0, 0.14, 0], spine: [0, 0.22, 0], head: [0, 0.16, 0],
  handL: [0.25, 1.04, 0.36], handR: [-0.25, 1.06, 0.34],
  footL: [0.21, 0.085, 0.1], footR: [-0.21, 0.085, -0.1], footTurnL: [0.3, 0, 0], footTurnR: [-0.3, 0, 0],
};
/** Abaixado, com as mãos nos joelhos, para enxergar a luta no chão. */
const CROUCH: Pose = {
  ...WATCH,
  hips: [0, 0.62, -0.2], hipsTurn: [0, 0.5, 0], spine: [0, 0.35, 0], head: [0, 0.42, 0],
  handL: [0.25, 0.6, 0.28], handR: [-0.25, 0.6, 0.26], elbowL: [1, 0, -0.3], elbowR: [-1, 0, -0.3],
  footL: [0.25, 0.085, 0.14], footR: [-0.25, 0.085, -0.08], kneeL: [0.35, 0, 1], kneeR: [-0.35, 0, 1],
};

export const REFEREE_LOOK: FighterLook = {
  sex: 'male', outfit: 'referee', height: 1.8, morphs: { muscle: 0.1, soft: 0.3 }, hair: 'short02',
  tone: [188, 138, 108], hairColor: [44, 38, 34], scalp: 1, beard: 0.35, shorts: '#191d20', trim: '#191d20', gloves: '#191d20',
};

/** Árbitro: acompanha a luta do lado de lá da câmera e corre para encerrar. Não decide nada. */
export class Referee {
  private readonly feet: Footwork;
  private pose: Pose = WATCH;
  private time = 0;
  private sinceEnd = 0;
  private isMoving = false;
  /** Lado em que atende quem caiu, escolhido uma vez só. */
  private bend = 1;

  constructor(readonly model: FighterModel) {
    this.feet = new Footwork(model.root);
  }

  /** Vai direto para o lugar, sem caminhar: usado nos cortes de cena. */
  place(combat: Combat, camera: Vector3) {
    const { root } = this.model;
    root.position.copy(this.spotFor(combat, camera, null));
    root.quaternion.copy(this.turnTo(combat, null));
    root.updateMatrixWorld();
    this.feet.plant(WATCH);
  }

  update(combat: Combat, moods: Record<Side, Mood>, camera: Vector3, seconds: number) {
    this.time += seconds;
    const fallen = (['red', 'blue'] as const).find((side) => moods[side] === 'out' || moods[side] === 'beaten') ?? null;
    if (fallen && this.sinceEnd === 0) this.bend = this.freeSide(combat, camera, fallen);
    this.sinceEnd = fallen ? this.sinceEnd + seconds : 0;
    const { root } = this.model;
    const way = this.spotFor(combat, camera, fallen).sub(root.position);
    const left = way.length();
    // Folga, para ele não ficar se ajeitando a cada passo dos lutadores.
    if (left > 0.4) this.isMoving = true;
    else if (left < 0.06) this.isMoving = false;
    if (this.isMoving) root.position.addScaledVector(way.normalize(), Math.min(left * (1 - Math.exp(-seconds * 3)), TOP_SPEED * seconds));
    this.keepClear(combat);
    root.quaternion.slerp(this.turnTo(combat, fallen), 1 - Math.exp(-seconds * 6));
    root.updateMatrixWorld();
    this.pose = blend(this.pose, this.goal(combat, moods, fallen), 1 - Math.exp(-seconds * 7));
    applyPose(this.model, this.feet.walk(this.pose, seconds));
  }

  private goal(combat: Combat, moods: Record<Side, Mood>, fallen: Side | null): Pose {
    if (fallen) {
      if (this.sinceEnd > WAVE_SECONDS) return CROUCH;
      // Cruza e abre os braços no alto: acabou.
      const swing = 0.16 - Math.cos(this.sinceEnd * 9) * 0.34;
      return { ...WATCH, handL: [swing, 1.66, 0.42], handR: [-swing, 1.7, 0.34], elbowL: [1, -0.3, 0], elbowR: [-1, -0.3, 0] };
    }
    if (moods.red === 'rest') return REST;
    if (combat.ground) return CROUCH;
    const breath = Math.sin(this.time * 1.8) * 0.012;
    return { ...WATCH, handL: [WATCH.handL[0], WATCH.handL[1] + breath, WATCH.handL[2]], handR: [WATCH.handR[0], WATCH.handR[1] - breath, WATCH.handR[2]] };
  }

  private centre(combat: Combat, fallen: Side | null): Vector3 {
    const { red, blue } = combat;
    return fallen ? new Vector3(combat[fallen].x, 0, combat[fallen].z) : new Vector3((red.x + blue.x) / 2, 0, (red.z + blue.z) / 2);
  }

  /** O lado de quem caiu que está mais longe do vencedor. */
  private freeSide(combat: Combat, camera: Vector3, fallen: Side): number {
    const winner = combat[other(fallen)];
    const gapOf = (bend: number) => {
      this.bend = bend;
      return this.spotFor(combat, camera, fallen).distanceTo(new Vector3(winner.x, 0, winner.z));
    };
    return gapOf(1) >= gapOf(-1) ? 1 : -1;
  }

  private spotFor(combat: Combat, camera: Vector3, fallen: Side | null): Vector3 {
    const centre = this.centre(combat, fallen);
    const angle = Math.atan2(centre.x - camera.x, centre.z - camera.z) + OFF_AXIS * (fallen ? this.bend * 1.6 : 1);
    const distance = fallen ? 1.1 : combat.ground ? 1.7 : 2.2;
    const spot = new Vector3(centre.x + Math.sin(angle) * distance, 0, centre.z + Math.cos(angle) * distance);
    return spot.clampLength(0, LIMIT);
  }

  private turnTo(combat: Combat, fallen: Side | null): Quaternion {
    const centre = this.centre(combat, fallen).sub(this.model.root.position);
    return new Quaternion().setFromAxisAngle(UP, Math.atan2(centre.x, centre.z));
  }

  private keepClear({ red, blue }: Combat) {
    const { position } = this.model.root;
    for (const { x, z } of [red, blue]) {
      const away = new Vector3(position.x - x, 0, position.z - z);
      const gap = away.length();
      if (gap < CLEARANCE) position.addScaledVector(away.normalize(), clamp(CLEARANCE - gap, 0, 0.05));
    }
  }
}
