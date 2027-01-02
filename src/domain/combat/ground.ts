import type { Side, Submission } from '../fight/ending.ts';
import { pick, type Random } from '../random/random.ts';
import { isTop, type MoveId } from './moves.ts';
import { other, type Combat, type CombatEvent, type Direction, type Ground, type Intent, type Position } from './state.ts';
import { endFight, spend } from './strikes.ts';

export const DIRECTIONS: readonly Direction[] = ['up', 'right', 'down', 'left'];
const NEXT: Record<Position, Position | null> = { guard: 'half', half: 'mount', mount: 'back', back: null };
const TOP_SUBS: Record<Position, readonly Submission[]> = {
  guard: ['guillotine'],
  half: ['kimura', 'armTriangle', 'kneebar'],
  mount: ['armbar', 'americana', 'armTriangle'],
  back: ['rearNaked'],
};
const BOTTOM_SUBS: readonly Submission[] = ['triangle', 'armbar', 'kimura', 'guillotine', 'heelHook'];
const POSITION_RISK: Record<Position, number> = { guard: 0, half: 0.06, mount: 0.16, back: 0.26 };
const IDLE_LIMIT = 9;
const PROMPT_SECONDS = 0.95;

export const roleOf = ({ top }: Ground, side: Side) => (top === side ? 'top' : 'bottom');
/** De baixo, só dá para finalizar com as pernas livres. */
export const canSubmit = (ground: Ground, side: Side) => roleOf(ground, side) === 'top' || ground.position === 'guard';

export function standUp(combat: Combat): void {
  const { ground } = combat;
  if (!ground) return;
  const top = combat[ground.top];
  const bottom = combat[other(ground.top)];
  combat.ground = null;
  combat.submission = null;
  // Levantam separados, cada um para o seu lado.
  top.x -= Math.sin(top.facing) * 0.55;
  top.z -= Math.cos(top.facing) * 0.55;
  for (const fighter of [top, bottom]) {
    fighter.move = null;
    fighter.queued = null;
    fighter.unanswered = 0;
  }
}

/** Passagens, raspagens, levantadas e botes: técnica, fôlego e posição decidem. */
export function landGrapple(combat: Combat, side: Side, id: MoveId, random: Random, events: CombatEvent[]): void {
  const { ground } = combat;
  if (!ground) return;
  const me = combat[side];
  const rival = combat[other(side)];
  const fuel = (me.stamina - rival.stamina) * 0.003;
  const gap = me.skills.jiujitsu * 0.5 + me.skills.wrestling * 0.5 - (rival.skills.jiujitsu * 0.5 + rival.skills.wrestling * 0.5);
  const held = rival.isBlocking ? 0.14 : 0;
  const risk = POSITION_RISK[ground.position];
  ground.idle = 0;
  if (id === 'pass') {
    const next = NEXT[ground.position];
    if (next && random() < 0.5 + gap * 0.6 + fuel - held) {
      ground.position = next;
      events.push({ type: 'passed', by: side });
    }
  } else if (id === 'backOut') {
    standUp(combat);
    events.push({ type: 'standUp', by: side });
  } else if (id === 'getUp' && random() < 0.44 + gap * 0.5 + fuel - risk) {
    standUp(combat);
    events.push({ type: 'escaped', by: side });
  } else if (id === 'sweep' && random() < 0.34 + gap * 0.6 + fuel - risk) {
    combat.ground = { top: side, position: 'guard', idle: 0 };
    me.unanswered = 0;
    events.push({ type: 'reversal', by: side });
  } else if (id === 'topSub' || id === 'bottomSub') {
    if (!canSubmit(ground, side)) return;
    const kinds = id === 'topSub' ? TOP_SUBS[ground.position] : BOTTOM_SUBS;
    combat.submission = {
      attacker: side,
      kind: pick(random, kinds),
      hold: 6 + risk * 90 + (rival.health.head < 40 ? 8 : 0),
      escape: 28,
      prompt: pick(random, DIRECTIONS),
      left: PROMPT_SECONDS,
      answered: { red: false, blue: false },
    };
    rival.move = null;
    me.move = null;
    events.push({ type: 'subStart', by: side });
  }
}

/** Pedalada que entra limpa afasta o de cima e às vezes abre espaço para levantar. */
export function kickAway(combat: Combat, side: Side, random: Random, events: CombatEvent[]): void {
  const last = events.at(-1);
  if (!combat.ground || last?.type !== 'hit' || last.isBlocked || random() > 0.4) return;
  standUp(combat);
  events.push({ type: 'escaped', by: side });
}

/** Disputa da finalização: acertar a direção aperta ou afrouxa; errar entrega espaço. */
export function stepSubmission(combat: Combat, intents: Record<Side, Intent>, dt: number, random: Random, events: CombatEvent[]): void {
  const { submission: fight, ground } = combat;
  if (!fight || !ground) return;
  ground.idle = 0;
  const attacker = combat[fight.attacker];
  const defender = combat[other(fight.attacker)];
  for (const side of ['red', 'blue'] as const) {
    const { press } = intents[side];
    if (!press || fight.answered[side]) continue;
    fight.answered[side] = true;
    const isRight = press === fight.prompt;
    const me = combat[side];
    const rival = combat[other(side)];
    const gain = (11 + (me.skills.jiujitsu - rival.skills.jiujitsu) * 11) * (0.7 + 0.3 * (me.stamina / 100)) * (isRight ? 1 : -0.5);
    // Quem responde primeiro leva um pouco mais.
    const speed = 0.75 + 0.5 * (fight.left / PROMPT_SECONDS);
    if (side === fight.attacker) fight.hold += gain * speed;
    else fight.escape += gain * speed * 1.42;
    events.push({ type: 'prompt', by: side, isRight });
  }
  fight.hold = Math.max(0, fight.hold + dt * 1.5);
  fight.escape = Math.max(0, fight.escape);
  spend(attacker, dt * 2.6);
  spend(defender, dt * 2.2);
  if (fight.hold >= 100) return endFight(combat, fight.attacker, 'submission', events);
  if (fight.escape >= 100) {
    const isBottom = roleOf(ground, fight.attacker) === 'bottom';
    combat.submission = null;
    if (isBottom) ground.position = 'half';
    else if (ground.position !== 'guard') ground.position = 'guard';
    events.push({ type: 'escaped', by: other(fight.attacker) });
    return;
  }
  fight.left -= dt;
  if (fight.left > 0) return;
  fight.prompt = pick(random, DIRECTIONS.filter((direction) => direction !== fight.prompt));
  fight.left = PROMPT_SECONDS;
  fight.answered = { red: false, blue: false };
}

/** Controle conta para os juízes, e chão parado volta em pé. */
export function stepGround(combat: Combat, dt: number, events: CombatEvent[]): void {
  const { ground } = combat;
  if (!ground || combat.submission) return;
  const top = combat[ground.top];
  const bottom = combat[other(ground.top)];
  top.stats.control += dt * combat.pace;
  spend(bottom, dt * 0.8);
  ground.idle += dt;
  // O de baixo fica onde está, e o de cima se ajusta a ele.
  top.x = bottom.x;
  top.z = bottom.z;
  top.facing = bottom.facing + Math.PI;
  if (ground.idle < IDLE_LIMIT) return;
  standUp(combat);
  events.push({ type: 'refereeStand' });
}

export const isGroundMoveFor = (ground: Ground, side: Side, id: MoveId) => {
  if (roleOf(ground, side) === 'top') return isTop(id);
  // Da guarda, as pernas livres também finalizam e chutam.
  return id === 'getUp' || id === 'sweep' || id === 'bElbow' || ((id === 'bottomSub' || id === 'upKick') && canSubmit(ground, side));
};
