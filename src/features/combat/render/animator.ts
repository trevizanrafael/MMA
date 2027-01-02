import { Quaternion, Vector3 } from 'three';
import { isStrike, MOVES } from '../../../domain/combat/moves';
import { type Combat, type CombatEvent, type Fighter } from '../../../domain/combat/state';
import type { Side, Submission } from '../../../domain/fight/ending';
import type { FighterModel } from './fighterModel';
import { BEATEN, BLOCK, blend, BOTTOM, clamp, DAZED, GUARD, mirror, mixVec, OUT_COLD, REST, SLIP, smooth, TOP, VICTORY, type Pose, type Vec } from './pose';
import { applyPose } from './skeletonPose';
import { groundStrike, strikePose, type Aim } from './strikePoses';

const FEET = ['footL', 'footR'] as const;
type Foot = (typeof FEET)[number];
interface Step {
  /** Onde o pé está plantado no tatame. */
  spot: Vector3;
  from: Vector3;
  progress: number;
}
/** Mola que devolve o corpo ao lugar depois de um impacto. */
class Spring {
  value = 0;
  private speed = 0;
  push(amount: number) {
    this.speed += amount;
  }
  step(dt: number, stiffness = 190, damping = 15) {
    this.speed += (-this.value * stiffness - this.speed * damping) * dt;
    this.value += this.speed * dt;
  }
}

export type Mood = 'fight' | 'rest' | 'victory' | 'out' | 'beaten';

/** Corpo de um canto: lê o estado da luta e mexe o esqueleto. */
export class FighterAnimator {
  readonly model: FighterModel;
  private readonly side: Side;
  private pose: Pose = GUARD;
  private readonly steps: Record<Foot, Step>;
  private time: number;
  private wasGrounded = false;
  private readonly nod = new Spring();
  private readonly twist = new Spring();
  private readonly fold = new Spring();
  /** Cartão de referência para o adversário mirar. */
  readonly points: Record<keyof Aim, Vector3> = { head: new Vector3(), body: new Vector3(), legs: new Vector3() };

  constructor(model: FighterModel, side: Side, fighter: Fighter) {
    this.model = model;
    this.side = side;
    this.time = side === 'red' ? 0 : 1.7;
    const step = (): Step => ({ spot: new Vector3(), from: new Vector3(), progress: 1 });
    this.steps = { footL: step(), footR: step() };
    this.place(fighter);
  }

  /** Leva o corpo direto para a posição, sem caminhar até ela. */
  place({ x, z, facing }: Fighter) {
    const { root } = this.model;
    root.position.set(x, 0, z);
    root.rotation.y = facing;
    root.updateMatrixWorld();
    for (const foot of FEET) {
      this.steps[foot].spot.copy(root.localToWorld(new Vector3(...GUARD[foot])));
      this.steps[foot].progress = 1;
    }
  }

  react(event: CombatEvent) {
    if (event.type !== 'hit' || event.by === this.side) return;
    const force = event.damage * (event.isBlocked ? 0.5 : 1);
    if (event.part === 'head') {
      this.nod.push(event.move === 'uppercut' ? -force * 1.5 : -force * 0.9);
      this.twist.push(force * (event.move === 'hook' || event.move === 'highKick' ? 1.9 : 0.7) * (event.move === 'cross' ? -1 : 1));
    } else if (event.part === 'body') this.fold.push(force * 1.1);
    else this.twist.push(force * 0.35);
  }

  /** `seconds` é o tempo mostrado, que corre mais devagar na câmera lenta. */
  update(combat: Combat, rival: FighterAnimator | null, mood: Mood, seconds: number) {
    this.time += seconds;
    const fighter = combat[this.side];
    const { root } = this.model;
    const { ground } = combat;
    const glide = 1 - Math.exp(-seconds * (ground ? 9 : 22));
    root.position.x += (fighter.x - root.position.x) * glide;
    root.position.z += (fighter.z - root.position.z) * glide;
    root.quaternion.slerp(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), fighter.facing), glide);
    root.updateMatrixWorld();

    const aim = this.aimAt(rival);
    const isGrounded = ground !== null || mood === 'out' || mood === 'beaten';
    const goal = this.goalPose(combat, mood, aim);
    const rate = mood === 'out' ? 6.5 : isGrounded ? 7 : fighter.isBlocking ? 20 : 13;
    this.pose = blend(this.pose, goal, 1 - Math.exp(-seconds * rate));
    let shown = this.pose;
    if (!isGrounded) shown = this.walk(shown, seconds);
    this.wasGrounded = isGrounded;
    const { move } = fighter;
    if (mood === 'fight' && move) {
      if (ground && isStrike(move.id)) shown = groundStrike(shown, move.id, move.time, aim.head);
      else if (!ground) shown = strikePose(shown, move.id, move.time, aim, fighter.isSouthpaw);
    }
    applyPose(this.model, this.withImpact(shown, seconds));
    root.updateMatrixWorld();
    this.model.bones.head.getWorldPosition(this.points.head).y += 0.07;
    this.model.bones.chest.getWorldPosition(this.points.body).y -= 0.08;
    this.model.bones.calf_l.getWorldPosition(this.points.legs).y += 0.14;
  }

  private aimAt(rival: FighterAnimator | null): Aim {
    const { root } = this.model;
    const local = (point: Vector3 | undefined, fallback: Vec): Vec => (point ? root.worldToLocal(point.clone()).toArray() : fallback);
    return {
      head: local(rival?.points.head, [0, 1.58, 0.95]),
      body: local(rival?.points.body, [0, 1.15, 0.95]),
      legs: local(rival?.points.legs, [0, 0.6, 0.95]),
    };
  }

  private goalPose(combat: Combat, mood: Mood, aim: Aim): Pose {
    const fighter = combat[this.side];
    if (mood === 'out') return OUT_COLD;
    if (mood === 'beaten') return BEATEN;
    const breath = Math.sin(this.time * (2.2 + (100 - fighter.stamina) * 0.03));
    const tired = 1 - fighter.stamina / 100;
    if (mood !== 'fight') {
      const still = mood === 'victory' ? VICTORY : REST;
      const bounce = mood === 'victory' ? Math.abs(Math.sin(this.time * 5)) * 0.05 : 0;
      return { ...still, hips: [still.hips[0], still.hips[1] + bounce, still.hips[2]], spine: [0, still.spine[1] + breath * 0.03, 0] };
    }
    const { ground, submission } = combat;
    if (ground) {
      const isTop = ground.top === this.side;
      const base = (isTop ? TOP : BOTTOM)[ground.position];
      const pose = submission ? this.grip(base, isTop, submission.kind, submission.attacker === this.side, aim) : base;
      const effort = submission ? Math.sin(this.time * 17) * 0.02 : breath * 0.012;
      const shield: Partial<Pose> = fighter.isBlocking && !isTop ? { handL: [0.07, 0.4, -0.62], handR: [-0.07, 0.4, -0.6] } : {};
      return { ...pose, ...shield, hips: [pose.hips[0] + effort, pose.hips[1] + Math.abs(effort) * 0.5, pose.hips[2]] };
    }
    let pose = fighter.isBlocking ? BLOCK : GUARD;
    if (fighter.rocked > 0) pose = blend(pose, DAZED, clamp(fighter.rocked * 1.4));
    if (fighter.move?.id === 'slip') pose = blend(pose, SLIP, Math.sin(clamp(fighter.move.time / MOVES.slip.total) * Math.PI));
    if (fighter.isSouthpaw) pose = mirror(pose);
    // Ginga de lutador: sobe e desce no ritmo, menos quando está cansado.
    const bob = Math.sin(this.time * 7.4) * 0.014 * (1 - tired * 0.6);
    const sway = fighter.rocked > 0 ? Math.sin(this.time * 5) * 0.09 : Math.sin(this.time * 1.9) * 0.012;
    const drop = tired * 0.1;
    return {
      ...pose,
      hips: [pose.hips[0] + sway, pose.hips[1] + bob - tired * 0.03, pose.hips[2]],
      spine: [pose.spine[0], pose.spine[1] + breath * 0.02 + tired * 0.1, pose.spine[2]],
      handL: [pose.handL[0], pose.handL[1] + bob * 1.4 - drop, pose.handL[2] + Math.sin(this.time * 3.1) * 0.02],
      handR: [pose.handR[0], pose.handR[1] + bob * 1.2 - drop, pose.handR[2]],
    };
  }

  /** Encaixe da finalização, com as mãos e as pernas no lugar certo do adversário. */
  private grip(base: Pose, isTop: boolean, kind: Submission, isAttacker: boolean, { head }: Aim): Pose {
    const near = (x: number, y: number, z: number): Vec => [head[0] + x, head[1] + y, head[2] + z];
    if (!isAttacker) {
      // Quem está preso puxa o braço do adversário para respirar.
      return { ...base, handL: [0.08, base.hips[1] + 0.24, isTop ? 0.4 : -0.5], handR: [-0.08, base.hips[1] + 0.24, isTop ? 0.4 : -0.5] };
    }
    if (!isTop) {
      if (kind === 'heelHook') return { ...base, handL: [0.12, 0.3, 0.35], handR: [-0.12, 0.3, 0.35], spine: [0, 0.6, 0] };
      const legs: Partial<Pose> = kind === 'triangle' || kind === 'armbar'
        ? { footL: near(-0.12, 0.12, 0.28), footR: near(0.14, 0.05, 0.24), hips: [0, 0.24, 0.05], kneeL: [0.7, 0.9, 0], kneeR: [-0.7, 0.9, 0] }
        : {};
      return { ...base, ...legs, handL: near(0.1, -0.02, 0.05), handR: near(-0.1, -0.02, 0.05), spine: [0, 0.5, 0] };
    }
    if (kind === 'rearNaked' || kind === 'guillotine' || kind === 'armTriangle') {
      return {
        ...base,
        hips: [base.hips[0], 0.34, base.hips[2] + 0.06], hipsTurn: [0, 1.22, 0], head: [0.35, 1.2, 0.3],
        handL: near(-0.07, 0.02, 0.02), handR: near(0.1, 0.06, 0.08), elbowL: [1, -0.1, 0.1], elbowR: [-1, 0.1, 0.1],
      };
    }
    return {
      ...base,
      hips: [0.2, 0.3, base.hips[2] + 0.14], hipsTurn: [0.5, 1.05, 0.15], head: [0.3, 0.9, 0],
      handL: [head[0] + 0.42, 0.24, head[2] - 0.1], handR: [head[0] + 0.3, 0.3, head[2] - 0.16],
    };
  }

  /** Pés plantados: cada um só sai do chão quando ficou para trás, e nunca os dois juntos. */
  private walk(pose: Pose, seconds: number): Pose {
    const { root } = this.model;
    const out = { ...pose };
    FEET.forEach((foot, index) => {
      const step = this.steps[foot];
      const rest = this.steps[FEET[1 - index] ?? 'footL'];
      const home = root.localToWorld(new Vector3(...pose[foot]));
      if (this.wasGrounded) step.spot.copy(home);
      const gap = Math.hypot(home.x - step.spot.x, home.z - step.spot.z);
      if (step.progress >= 1 && gap > 0.11 && (rest.progress >= 0.6 || gap > 0.4)) {
        step.from.copy(step.spot);
        step.progress = 0;
      }
      if (step.progress < 1) {
        step.progress = Math.min(1, step.progress + seconds / 0.17);
        step.spot.lerpVectors(step.from, home, smooth(step.progress));
      }
      const local = root.worldToLocal(step.spot.clone());
      const lift = Math.sin(step.progress * Math.PI) * 0.055;
      out[foot] = [local.x, pose[foot][1] + lift, local.z];
    });
    return out;
  }

  private withImpact(pose: Pose, seconds: number): Pose {
    for (const spring of [this.nod, this.twist, this.fold]) spring.step(Math.min(seconds, 1 / 30));
    const nod = clamp(this.nod.value, -0.9, 0.9);
    const twist = clamp(this.twist.value, -0.9, 0.9);
    const fold = clamp(this.fold.value, -0.3, 0.8);
    return {
      ...pose,
      head: [pose.head[0] + twist, pose.head[1] + nod, pose.head[2] + twist * 0.35],
      spine: [pose.spine[0] + twist * 0.3, pose.spine[1] + nod * 0.35 + fold * 0.7, pose.spine[2]],
      hips: mixVec(pose.hips, [pose.hips[0], pose.hips[1], pose.hips[2] - 0.35], clamp(Math.abs(nod) * 0.25 + fold * 0.35)),
    };
  }

}
