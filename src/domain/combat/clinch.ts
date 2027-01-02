import type { Side } from '../fight/ending.ts';
import type { Random } from '../random/random.ts';
import type { MoveId } from './moves.ts';
import { other, type Clinch, type Combat, type CombatEvent, type Intent } from './state.ts';
import { spend } from './strikes.ts';

/** Distância entre os dois agarrados, em metros. */
const GRIP = 0.48;
/** Até onde as costas de quem está preso chegam: encostadas na grade. */
const FENCE = 4.5;
const DRIVE_SPEED = 2.3;
const WALK_SPEED = 0.6;
/** Giro de quem inverte a posição na grade, em radianos por segundo. */
const TURN_SPEED = 7;
const PART_SPEED = 3.6;
const IDLE_LIMIT = 6;

const BOTH = new Set<MoveId>(['cPunch', 'cElbow', 'cKnee', 'breakOff']);
const HOLDER = new Set<MoveId>(['cHeadKnee', 'drive', 'throw']);
export const isClinchMoveFor = (clinch: Clinch, side: Side, id: MoveId) =>
  BOTH.has(id) || (clinch.holder === side ? HOLDER.has(id) : id === 'turn');

const edgeOf = (combat: Combat, side: Side) => {
  const me = combat[side];
  const rival = combat[other(side)];
  return (me.skills.wrestling - rival.skills.wrestling) * 0.6 + ((me.edge ?? 1) - (rival.edge ?? 1)) * 0.25 + (me.stamina - rival.stamina) * 0.003;
};

/** Tentativa de agarrar: quem erra fica um instante aberto. */
export function landClinch(combat: Combat, side: Side, isInRange: boolean, random: Random, events: CombatEvent[]): void {
  const me = combat[side];
  const rival = combat[other(side)];
  const chance = 0.66 + edgeOf(combat, side) + (rival.rocked > 0 ? 0.3 : 0) + (rival.isBlocking ? 0.1 : 0) - (rival.move?.id === 'slip' ? 0.4 : 0);
  if (!isInRange || random() > chance) {
    me.stun = Math.max(me.stun, 0.3);
    events.push({ type: 'shrugged', by: other(side) });
    return;
  }
  for (const fighter of [me, rival]) {
    fighter.move = null;
    fighter.queued = null;
  }
  combat.clinch = { holder: side, isFence: false, idle: 0, turn: 0 };
  events.push({ type: 'clinched', by: side });
}

function letGo(combat: Combat): void {
  combat.clinch = null;
  for (const side of ['red', 'blue'] as const) {
    const fighter = combat[side];
    fighter.move = null;
    fighter.queued = null;
    fighter.speedX = -Math.sin(fighter.facing) * PART_SPEED;
    fighter.speedZ = -Math.cos(fighter.facing) * PART_SPEED;
  }
}

/** Inverter e soltar. Levar para a grade acontece andando, em `stepClinch`. */
export function landClinchMove(combat: Combat, side: Side, id: MoveId, random: Random, events: CombatEvent[]): void {
  const { clinch } = combat;
  if (!clinch) return;
  const isHolder = clinch.holder === side;
  if (id === 'breakOff') {
    if (!isHolder && random() > 0.46 + edgeOf(combat, side) - (clinch.isFence ? 0.14 : 0)) return;
    letGo(combat);
    events.push({ type: 'broke', by: side });
  } else if (id === 'turn' && random() < 0.44 + edgeOf(combat, side) - (clinch.isFence ? 0.06 : 0)) {
    clinch.holder = side;
    clinch.turn = clinch.isFence ? Math.PI : 0;
    clinch.isFence = false;
    clinch.idle = 0;
    combat[other(side)].move = null;
    events.push({ type: 'turned', by: side });
  }
}

/** Os dois andam como um corpo só: quem segura manda, e a grade segura quem está preso. */
export function stepClinch(combat: Combat, intents: Record<Side, Intent>, dt: number, events: CombatEvent[]): void {
  const { clinch } = combat;
  if (!clinch) return;
  const holder = combat[clinch.holder];
  const held = combat[other(clinch.holder)];
  const isDriving = holder.move?.id === 'drive';
  const wish = intents[clinch.holder];
  const size = Math.max(1, Math.hypot(wish.x, wish.z));
  const goal = isDriving
    ? { x: Math.sin(holder.facing) * DRIVE_SPEED, z: Math.cos(holder.facing) * DRIVE_SPEED }
    : clinch.isFence || holder.move || holder.stun > 0 ? { x: 0, z: 0 } : { x: (wish.x / size) * WALK_SPEED, z: (wish.z / size) * WALK_SPEED };
  const grip = 1 - Math.exp(-dt * 9);
  holder.speedX += (goal.x - holder.speedX) * grip;
  holder.speedZ += (goal.z - holder.speedZ) * grip;
  const turned = Math.min(clinch.turn, dt * TURN_SPEED);
  clinch.turn -= turned;

  const gap = Math.hypot(held.x - holder.x, held.z - holder.z);
  const angle = (gap > 0.001 ? Math.atan2(held.x - holder.x, held.z - holder.z) : holder.facing) + turned;
  const half = (gap + (GRIP - gap) * grip) / 2;
  const middle = { x: (holder.x + held.x) / 2 + holder.speedX * dt, z: (holder.z + held.z) / 2 + holder.speedZ * dt };
  const reach = Math.hypot(middle.x + Math.sin(angle) * half, middle.z + Math.cos(angle) * half);
  if (reach > FENCE) {
    middle.x *= 1 - (reach - FENCE) / reach;
    middle.z *= 1 - (reach - FENCE) / reach;
  }
  held.x = middle.x + Math.sin(angle) * half;
  held.z = middle.z + Math.cos(angle) * half;
  holder.x = middle.x - Math.sin(angle) * half;
  holder.z = middle.z - Math.cos(angle) * half;
  holder.facing = angle;
  held.facing = angle + Math.PI;
  held.speedX = holder.speedX;
  held.speedZ = holder.speedZ;

  const isFence = clinch.turn <= 0 && Math.hypot(held.x, held.z) > FENCE - 0.12 && Math.hypot(holder.x, holder.z) < Math.hypot(held.x, held.z) - GRIP * 0.5;
  if (isFence && !clinch.isFence) {
    if (isDriving) {
      holder.move = null;
      held.stamina = Math.max(0, held.stamina - 3);
    }
    events.push({ type: 'fenced', by: clinch.holder });
  }
  clinch.isFence = isFence;
  holder.stats.control += dt * combat.pace * (isFence ? 0.6 : 0.3);
  spend(holder, dt * 1.1);
  spend(held, dt * (isFence ? 2.4 : 1.5));
  clinch.idle += dt;
  if (clinch.idle < IDLE_LIMIT) return;
  letGo(combat);
  events.push({ type: 'refereeBreak' });
}
