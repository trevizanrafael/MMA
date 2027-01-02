import { Vector3, type Group } from 'three';
import { smooth, type Pose } from './pose';

const FEET = ['footL', 'footR'] as const;
type Foot = (typeof FEET)[number];
interface Step {
  /** Onde o pé está plantado no tatame. */
  spot: Vector3;
  from: Vector3;
  progress: number;
}

/** Pés plantados: cada um só sai do chão quando ficou para trás, e nunca os dois juntos. */
export class Footwork {
  private readonly steps: Record<Foot, Step>;

  constructor(private readonly root: Group) {
    const step = (): Step => ({ spot: new Vector3(), from: new Vector3(), progress: 1 });
    this.steps = { footL: step(), footR: step() };
  }

  /** Planta os dois pés onde a pose pede, sem passo. */
  plant(pose: Pose) {
    for (const foot of FEET) {
      this.steps[foot].spot.copy(this.root.localToWorld(new Vector3(...pose[foot])));
      this.steps[foot].progress = 1;
    }
  }

  walk(pose: Pose, seconds: number): Pose {
    const { root } = this;
    const out = { ...pose };
    FEET.forEach((foot, index) => {
      const step = this.steps[foot];
      const rest = this.steps[FEET[1 - index] ?? 'footL'];
      const home = root.localToWorld(new Vector3(...pose[foot]));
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
}
