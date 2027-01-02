import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { BoneName } from './bodyData';
import type { FighterModel } from './fighterModel';
import type { Pose, Vec } from './pose';

const FORWARD = new Vector3(0, 0, 1);
const BACKWARD = new Vector3(0, 0, -1);
const PARENTS: Partial<Record<BoneName, BoneName>> = {
  spine1: 'pelvis', spine2: 'spine1', chest: 'spine2', neck: 'chest', head: 'neck',
  clavicle_l: 'chest', clavicle_r: 'chest',
};

const turnOf = ([yaw, pitch, roll]: Vec, share = 1) =>
  new Quaternion().setFromEuler(new Euler(pitch * share, yaw * share, roll * share, 'YXZ'));
const vectorOf = (value: Vec) => new Vector3(...value);

/** Orientação que leva a direção e o eixo de dobra do repouso para os de agora. */
function frame(direction: Vector3, axis: Vector3): Matrix4 {
  const x = direction.clone().normalize();
  const z = x.clone().cross(axis).normalize();
  const y = z.clone().cross(x);
  return new Matrix4().makeBasis(x, y, z);
}
const between = (fromDirection: Vector3, fromAxis: Vector3, direction: Vector3, axis: Vector3) =>
  new Quaternion().setFromRotationMatrix(frame(direction, axis).multiply(frame(fromDirection, fromAxis).transpose()));

/** Põe o esqueleto na postura pedida. Tudo no espaço do lutador, em que os ossos nascem sem rotação. */
export function applyPose({ bones, rest }: FighterModel, pose: Pose): void {
  const turns = {} as Record<BoneName, Quaternion>;
  const spots = {} as Record<BoneName, Vector3>;
  const settle = (name: BoneName, turn: Quaternion, parent?: BoneName) => {
    turns[name] = turn;
    if (parent) {
      spots[name] = rest[name].clone().sub(rest[parent]).applyQuaternion(turns[parent]).add(spots[parent]);
      bones[name].quaternion.copy(turns[parent]).invert().multiply(turn);
    } else bones[name].quaternion.copy(turn);
  };

  spots.pelvis = vectorOf(pose.hips);
  bones.pelvis.position.copy(spots.pelvis);
  settle('pelvis', turnOf(pose.hipsTurn));
  const third = turnOf(pose.spine, 1 / 3);
  for (const name of ['spine1', 'spine2', 'chest'] as const) {
    const parent = PARENTS[name] ?? 'pelvis';
    settle(name, turns[parent].clone().multiply(third), parent);
  }
  const look = turnOf(pose.head);
  settle('neck', turns.chest.clone().slerp(look, 0.5), 'chest');
  settle('head', look, 'neck');

  for (const side of ['l', 'r'] as const) {
    const isLeft = side === 'l';
    const hand = vectorOf(isLeft ? pose.handL : pose.handR);
    const clavicle = `clavicle_${side}` as const;
    settle(clavicle, turns.chest.clone(), 'chest');
    // O ombro acompanha a mão que se estica, o que dá alcance e vida ao soco.
    const resting = rest[`upperarm_${side}`].clone().sub(rest[clavicle]).applyQuaternion(turns.chest).normalize();
    const wanted = hand.clone().sub(spots[clavicle]).normalize();
    const follow = new Quaternion().setFromUnitVectors(resting, wanted);
    settle(clavicle, new Quaternion().slerp(follow, 0.2).multiply(turns.chest), 'chest');
    const arm = [`upperarm_${side}`, `forearm_${side}`, `hand_${side}`] as const;
    bend(arm, clavicle, hand, vectorOf(isLeft ? pose.elbowL : pose.elbowR), FORWARD);
    settle(arm[2], turns[arm[1]].clone(), arm[1]);

    const leg = [`thigh_${side}`, `calf_${side}`, `foot_${side}`] as const;
    bend(leg, 'pelvis', vectorOf(isLeft ? pose.footL : pose.footR), vectorOf(isLeft ? pose.kneeL : pose.kneeR), BACKWARD);
    settle(leg[2], turnOf(isLeft ? pose.footTurnL : pose.footTurnR), leg[1]);
    settle(`toe_${side}`, turns[leg[2]].clone(), leg[2]);
  }

  /** Dois ossos até o alvo, com a junta apontando para `pole`. */
  function bend([upper, lower, end]: readonly [BoneName, BoneName, BoneName], parent: BoneName, target: Vector3, pole: Vector3, flexion: Vector3) {
    const start = rest[upper].clone().sub(rest[parent]).applyQuaternion(turns[parent]).add(spots[parent]);
    const upperRest = rest[lower].clone().sub(rest[upper]);
    const lowerRest = rest[end].clone().sub(rest[lower]);
    const a = upperRest.length();
    const b = lowerRest.length();
    const line = target.clone().sub(start);
    const reach = Math.min(Math.max(line.length(), Math.abs(a - b) + 0.02), (a + b) * 0.995);
    line.normalize();
    const side = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
    const cos = (a * a + reach * reach - b * b) / (2 * a * reach);
    const joint = start.clone().addScaledVector(line, a * cos).addScaledVector(side, a * Math.sqrt(Math.max(0, 1 - cos * cos)));
    const tip = start.clone().addScaledVector(line, reach);
    const upperNow = joint.clone().sub(start);
    const lowerNow = tip.sub(joint);
    const axis = side.clone().cross(line);
    const axisRest = upperRest.clone().cross(flexion);
    settle(upper, between(upperRest, axisRest, upperNow, axis), parent);
    settle(lower, between(lowerRest, axisRest, lowerNow, axis), upper);
  }
}
