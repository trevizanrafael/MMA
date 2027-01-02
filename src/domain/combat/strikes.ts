import type { Side } from '../fight/ending.ts';
import type { Random } from '../random/random.ts';
import { isSpin, isStrike, MOVES, type MoveId, type Part } from './moves.ts';
import { distance, other, type Combat, type CombatEvent, type Fighter } from './state.ts';

const ARENA_RADIUS = 4.3;
/** Menor distância entre os dois em pé. */
export const CLOSEST = 0.72;
const KNOCKDOWN_HEAD = 46;
const TKO_UNANSWERED = 9;
/** Segundos aberto depois de errar um golpe rodado. */
const SPIN_MISS = 0.38;
/** Velocidade que o chute frontal dá a quem leva, em m/s: pouco mais de meio metro para trás. */
const SHOVE = 6.5;

export function endFight(combat: Combat, winner: Side, method: 'ko' | 'tko' | 'submission', events: CombatEvent[]): void {
  if (combat.finish) return;
  const second = Math.min(300, Math.max(1, Math.round(combat.clock)));
  const submission = method === 'submission' ? (combat.submission?.kind ?? 'rearNaked') : null;
  combat.finish = { winner, ending: { method, round: combat.round, second, submission } };
  events.push({ type: 'finish', by: winner });
}

/** Cansaço: abaixo de metade da energia, os golpes perdem força e velocidade. */
export const freshness = ({ stamina }: Fighter) => 0.55 + 0.45 * Math.min(1, stamina / 50);

export function spend(fighter: Fighter, amount: number): void {
  const cost = amount * (1.25 - fighter.skills.cardio * 0.5);
  fighter.stamina = Math.max(0, fighter.stamina - cost);
  fighter.wind = Math.max(35, fighter.wind - cost * 0.055);
}

/** Chance de o golpe passar limpo: esquiva em andamento anula, e técnica decide o resto. */
function isEvaded(attacker: Fighter, defender: Fighter, part: Part, random: Random): boolean {
  if (defender.move?.id === 'slip' && part === 'head') {
    defender.counter = 0.7;
    return true;
  }
  if (defender.rocked > 0) return false;
  const footwork = Math.min(1, Math.hypot(defender.speedX, defender.speedZ) / 1.6);
  const chance = 0.1 + (defender.skills.speed - attacker.skills.striking) * 0.22 + footwork * 0.12;
  return random() < chance;
}

export function landStrike(combat: Combat, side: Side, id: MoveId, random: Random, events: CombatEvent[]): void {
  const attacker = combat[side];
  const defender = combat[other(side)];
  const move = MOVES[id];
  const isGround = combat.ground !== null;
  // Agarrados ou no chão não há distância para errar, nem espaço para a guarda fechar direito.
  const isClose = isGround || combat.clinch !== null;
  if (!isClose && (distance(combat) > move.reach + 0.12 || isEvaded(attacker, defender, move.part, random))) {
    if (isSpin(id)) attacker.stun = Math.max(attacker.stun, SPIN_MISS);
    events.push({ type: 'miss', by: side, move: id });
    return;
  }
  const isBlocked = defender.isBlocking && defender.rocked <= 0 && random() < (isClose ? 0.72 : 0.92);
  const guard = !isBlocked ? 1 : move.part === 'legs' ? 0.45 : isClose ? 0.3 : 0.2;
  const power = 0.2 + attacker.skills.power * 0.3 + attacker.skills.striking * 0.22;
  const bonus = (attacker.counter > 0 ? 1.45 : 1) * (defender.rocked > 0 ? 1.3 : 1);
  const toughness = move.part === 'head' ? 0.82 + defender.skills.chin * 0.4 : 1;
  const damage = (move.damage * power * bonus * guard * freshness(attacker) * ((attacker.edge ?? 1) / (defender.edge ?? 1)) * (0.8 + random() * 0.45)) / toughness;
  const { health } = defender;
  health[move.part] = Math.max(0, health[move.part] - damage);
  if (move.part === 'body') {
    defender.stamina = Math.max(0, defender.stamina - damage * 0.9);
    defender.wind = Math.max(30, defender.wind - damage * 0.28);
  }
  attacker.counter = 0;
  attacker.stats.landed += isBlocked ? 0 : 1;
  attacker.stats.damage += damage;
  const isHeavy = !isBlocked && damage > 4.4;
  events.push({ type: 'hit', by: side, move: id, part: move.part, damage, isBlocked, isHeavy });
  if (id === 'frontKick') {
    defender.speedX += Math.sin(attacker.facing) * SHOVE;
    defender.speedZ += Math.cos(attacker.facing) * SHOVE;
  }
  if (combat.ground) combat.ground.idle = 0;
  if (combat.clinch) combat.clinch.idle = 0;
  if (!isBlocked) {
    defender.unanswered += 1;
    defender.stun = Math.max(defender.stun, Math.min(0.42, 0.06 + damage * 0.036));
    // Golpe recebido interrompe o que o adversário estava armando.
    if (defender.move && !defender.move.hasLanded && damage > 2.5 && !isClose) defender.move = null;
  }
  react(combat, side, id, damage, random, events);
}

/** Consequências: grogue, queda por golpe e interrupção do árbitro. */
function react(combat: Combat, side: Side, id: MoveId, damage: number, random: Random, events: CombatEvent[]): void {
  const defender = combat[other(side)];
  const { head, body, legs } = defender.health;
  const { part } = MOVES[id];
  if (combat.ground) {
    if (head <= 0 || body <= 0 || (head < 22 && defender.unanswered >= TKO_UNANSWERED)) endFight(combat, side, 'tko', events);
    return;
  }
  if (part === 'head' && head <= 0) return endFight(combat, side, 'ko', events);
  if (body <= 0 || legs <= 0) return endFight(combat, side, 'tko', events);
  if (part === 'legs' || damage < 2.8) return;
  const danger = part === 'head' ? (KNOCKDOWN_HEAD - head) / KNOCKDOWN_HEAD : (24 - body) / 40;
  if (random() < danger * (damage / 7.5) * (defender.rocked > 0 ? 1.5 : 0.75)) {
    combat[side].stats.knockdowns += 1;
    defender.move = null;
    defender.rocked = 1.6;
    combat.ground = { top: side, position: random() < 0.5 ? 'guard' : 'half', idle: 0 };
    events.push({ type: 'knockdown', by: side });
  } else if (part === 'head' && random() < 0.1 + danger * 0.45) {
    defender.rocked = 1.5 + random();
    defender.move = null;
    events.push({ type: 'rocked', by: side });
  }
}

/** Queda na entrada ou arremesso no corpo a corpo: quem defende a tempo, ou é melhor de luta agarrada, estufa. */
export function landTakedown(combat: Combat, side: Side, id: 'takedown' | 'throw', random: Random, events: CombatEvent[]): void {
  const attacker = combat[side];
  const defender = combat[other(side)];
  const isInRange = distance(combat) <= MOVES[id].reach;
  if (combat.clinch) combat.clinch.idle = 0;
  const isThrow = id === 'throw';
  const gap = attacker.skills.wrestling - defender.skills.wrestling + ((attacker.edge ?? 1) - (defender.edge ?? 1)) * 0.25;
  const chance =
    (isThrow ? (combat.clinch?.isFence ? 0.6 : 0.52) : 0.56) + gap * 0.75 - (defender.isBlocking ? 0.3 : 0) + (defender.rocked > 0 ? 0.35 : 0) +
    (defender.move && isStrike(defender.move.id) ? 0.16 : 0) + (attacker.stamina - defender.stamina) * 0.002;
  if (!isInRange || random() > chance) {
    attacker.stun = Math.max(attacker.stun, 0.35);
    events.push({ type: 'stuffed', by: side });
    return;
  }
  attacker.stats.takedowns += 1;
  defender.move = null;
  const isDeep = random() < 0.55;
  if (isThrow) {
    // O arremesso cai melhor colocado e tira o ar de quem bate no chão.
    defender.health.body = Math.max(1, defender.health.body - 3.5);
    defender.stamina = Math.max(0, defender.stamina - 6);
  }
  combat.ground = { top: side, position: isThrow ? (isDeep ? 'half' : 'mount') : isDeep ? 'guard' : 'half', idle: 0 };
  events.push({ type: isThrow ? 'thrown' : 'takedown', by: side });
}

/** Mantém os dois dentro da grade e sem se atravessar. */
export function keepApart(combat: Combat): void {
  const { red, blue } = combat;
  const gap = distance(combat);
  if (combat.clinch) return;
  if (gap < CLOSEST && !combat.ground) {
    const push = (CLOSEST - gap) / 2;
    const ux = gap > 0.001 ? (red.x - blue.x) / gap : 1;
    const uz = gap > 0.001 ? (red.z - blue.z) / gap : 0;
    red.x += ux * push;
    red.z += uz * push;
    blue.x -= ux * push;
    blue.z -= uz * push;
  }
  for (const fighter of [red, blue]) {
    const radius = Math.hypot(fighter.x, fighter.z);
    if (radius <= ARENA_RADIUS) continue;
    fighter.x *= ARENA_RADIUS / radius;
    fighter.z *= ARENA_RADIUS / radius;
  }
}
