import type { Side } from '../fight/ending.ts';
import type { Random } from '../random/random.ts';
import { isClinchMoveFor, landClinch, landClinchMove, stepClinch } from './clinch.ts';
import { isGroundMoveFor, kickAway, landGrapple, stepGround, stepSubmission } from './ground.ts';
import { decide, scoreRound } from './judges.ts';
import { isStanding, isStrike, MOVES, type MoveId } from './moves.ts';
import { distance, IDLE, other, type Combat, type CombatEvent, type Fighter, type Intent } from './state.ts';
import { freshness, keepApart, landStrike, landTakedown, spend } from './strikes.ts';

/** O motor anda sempre neste passo, para o mesmo começo dar sempre no mesmo fim. */
export const STEP = 1 / 60;
/** Quanto antes do fim de um golpe já vale pedir o próximo. */
const QUEUE_WINDOW = 0.28;

const isAllowed = (combat: Combat, side: Side, id: MoveId) =>
  combat.ground ? isGroundMoveFor(combat.ground, side, id) : combat.clinch ? isClinchMoveFor(combat.clinch, side, id) : isStanding(id);

function start(combat: Combat, side: Side, id: MoveId): void {
  const fighter = combat[side];
  const move = MOVES[id];
  if (!isAllowed(combat, side, id) || (fighter.stamina < move.stamina * 0.6 && id !== 'jab' && id !== 'gPunch')) return;
  fighter.move = { id, time: 0, hasLanded: false };
  fighter.queued = null;
  spend(fighter, move.stamina);
  if (isStrike(id)) {
    fighter.stats.thrown += 1;
    // Golpear por baixo não convence o árbitro: no chão, só sair dali zera a conta.
    if (combat.ground?.top !== other(side)) fighter.unanswered = 0;
  }
}

function stepMove(combat: Combat, side: Side, intent: Intent, dt: number, random: Random, events: CombatEvent[]): void {
  const fighter = combat[side];
  const wanted = intent.move;
  if (fighter.stun > 0 || fighter.rocked > 1) {
    fighter.queued = null;
    return;
  }
  if (!fighter.move) {
    const next = wanted ?? fighter.queued;
    if (next) start(combat, side, next);
    return;
  }
  const { move } = fighter;
  const { hit, total } = MOVES[move.id];
  if (wanted && total - move.time < QUEUE_WINDOW + hit) fighter.queued = wanted;
  move.time += dt * (0.88 + fighter.skills.speed * 0.26) * (0.7 + 0.3 * freshness(fighter));
  if (!move.hasLanded && move.time >= hit) {
    move.hasLanded = true;
    if (isStrike(move.id)) {
      landStrike(combat, side, move.id, random, events);
      if (move.id === 'upKick') kickAway(combat, side, random, events);
    }
    else if (move.id === 'clinch') landClinch(combat, side, distance(combat) <= MOVES.clinch.reach, random, events);
    else if (combat.clinch && move.id !== 'throw') landClinchMove(combat, side, move.id, random, events);
    else if (move.id === 'takedown' || move.id === 'throw') landTakedown(combat, side, move.id, random, events);
    else if (move.id !== 'slip') landGrapple(combat, side, move.id, random, events);
  }
  // A ação pode ter mudado a posição e limpado o golpe.
  if (fighter.move && fighter.move.time >= total) fighter.move = null;
}

function walk(combat: Combat, side: Side, intent: Intent, dt: number): void {
  const fighter = combat[side];
  const rival = combat[other(side)];
  const size = Math.max(1, Math.hypot(intent.x, intent.z));
  const legs = 0.55 + 0.45 * (fighter.health.legs / 100);
  // Quem vai agarrar avança junto com o bote.
  const isLunge = fighter.move?.id === 'takedown' || fighter.move?.id === 'clinch';
  const busy = fighter.move ? (isLunge ? 1.5 : 0.35) : 1;
  const pace = (1.5 + fighter.skills.speed * 0.9) * legs * busy * (fighter.isBlocking ? 0.55 : 1) * (fighter.rocked > 0 ? 0.35 : 1);
  let goalX = (intent.x / size) * pace;
  let goalZ = (intent.z / size) * pace;
  if (isLunge && distance(combat) > 0.8) {
    goalX = Math.sin(fighter.facing) * pace;
    goalZ = Math.cos(fighter.facing) * pace;
  }
  const grip = 1 - Math.exp(-dt * 11);
  fighter.speedX += (goalX - fighter.speedX) * grip;
  fighter.speedZ += (goalZ - fighter.speedZ) * grip;
  fighter.x += fighter.speedX * dt;
  fighter.z += fighter.speedZ * dt;
  const wanted = Math.atan2(rival.x - fighter.x, rival.z - fighter.z);
  const turn = Math.atan2(Math.sin(wanted - fighter.facing), Math.cos(wanted - fighter.facing));
  fighter.facing += turn * (1 - Math.exp(-dt * 12));
}

function recover(fighter: Fighter, dt: number): void {
  fighter.rocked = Math.max(0, fighter.rocked - dt);
  fighter.stun = Math.max(0, fighter.stun - dt);
  fighter.counter = Math.max(0, fighter.counter - dt);
  const isWorking = fighter.move !== null;
  const rate = (4.5 + fighter.skills.cardio * 6) * (isWorking ? 0.15 : 1) * (fighter.isBlocking ? 0.6 : 1);
  fighter.stamina = Math.min(fighter.wind, fighter.stamina + rate * dt);
}

/** Um passo da luta. Muda o estado recebido e devolve o que aconteceu. */
export function stepCombat(combat: Combat, intents: Partial<Record<Side, Intent>>, random: Random, dt = STEP): CombatEvent[] {
  const events: CombatEvent[] = [];
  if (combat.finish || combat.isResting) return events;
  const both = { red: intents.red ?? IDLE, blue: intents.blue ?? IDLE };
  // Alterna quem é resolvido primeiro, para nenhum canto levar vantagem.
  const order: Side[] = Math.round(combat.clock * 60) % 2 === 0 ? ['red', 'blue'] : ['blue', 'red'];
  if (combat.submission) stepSubmission(combat, both, dt, random, events);
  else {
    for (const side of order) {
      const fighter = combat[side];
      fighter.isBlocking = both[side].isBlocking && !fighter.move && fighter.rocked <= 1;
      if (!combat.ground && !combat.clinch) walk(combat, side, both[side], dt);
      stepMove(combat, side, both[side], dt, random, events);
      if (combat.finish) return events;
    }
    // Queda ou knockdown desfaz a pegada.
    if (combat.ground) combat.clinch = null;
    stepClinch(combat, both, dt, events);
    stepGround(combat, dt, events);
  }
  for (const side of order) recover(combat[side], dt);
  keepApart(combat);
  if (combat.finish) return events;
  combat.clock = Math.min(300, combat.clock + dt * combat.pace);
  if (combat.clock >= 300) {
    scoreRound(combat, random);
    combat.isResting = true;
    combat.ground = null;
    combat.clinch = null;
    combat.submission = null;
    events.push({ type: 'roundEnd' });
    if (combat.round >= combat.rounds) {
      combat.finish = decide(combat.cards);
      if (combat.finish.winner) events.push({ type: 'finish', by: combat.finish.winner });
    }
  }
  return events;
}
