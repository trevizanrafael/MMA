import type { Side } from '../fight/ending.ts';
import { randomInt, type Random } from '../random/random.ts';
import { DIRECTIONS, roleOf } from './ground.ts';
import { isStrike, MOVES, type MoveId } from './moves.ts';
import { distance, IDLE, other, type Combat, type Intent } from './state.ts';

export const LEVELS = ['easy', 'normal', 'hard'] as const;
export type Level = (typeof LEVELS)[number];
/** Tempo de reação, acerto da defesa e pausa entre ataques. */
const TUNING: Record<Level, { react: number; read: number; rest: number; prompt: number }> = {
  easy: { react: 0.34, read: 0.28, rest: 1.5, prompt: 0.58 },
  normal: { react: 0.24, read: 0.46, rest: 0.72, prompt: 0.78 },
  hard: { react: 0.16, read: 0.64, rest: 0.4, prompt: 0.92 },
};
/** Vantagem do computador em cada dificuldade. */
export const EDGES: Record<Level, number> = { easy: 0.66, normal: 0.92, hard: 1.1 };
const COMBOS: readonly (readonly MoveId[])[] = [
  ['jab'], ['jab', 'jab'], ['jab', 'cross'], ['jab', 'cross', 'hook'], ['cross', 'hook'], ['jab', 'lowKick'], ['lowKick'],
  ['jab', 'frontKick'], ['jab', 'cross', 'lowKick'], ['bodyKick'], ['highKick'], ['bodyJab', 'hook'], ['jab', 'bodyHook', 'hook'], ['uppercut', 'hook'],
];

const CLOSE: readonly (readonly MoveId[])[] = [['knee'], ['elbow'], ['elbow', 'knee'], ['knee', 'elbow'], ['clinch'], ['jab', 'clinch']];
/** Só quem bate bem arrisca, e raramente. */
const FLASHY: readonly (readonly MoveId[])[] = [['spinKick'], ['wheelKick'], ['backFist'], ['jab', 'backFist'], ['lowKick', 'spinKick']];

/** O canto do computador. Guarda o plano do momento e reage com atraso humano. */
export function createBrain(side: Side, level: Level, random: Random): (combat: Combat, dt: number) => Intent {
  const tuning = TUNING[level];
  let wait = 0.6 + random();
  let queue: MoveId[] = [];
  let strafe = 0;
  let range = 1.9;
  let think = 0;
  let guard = 0;
  let seen: object | null = null;
  let plan: Intent = IDLE;

  function stand(combat: Combat): Intent {
    const me = combat[side];
    const rival = combat[other(side)];
    const gap = distance(combat);
    // Vê o golpe chegando e decide, uma vez por golpe, se defende.
    if (rival.move && rival.move !== seen && rival.move.time >= tuning.react * 0.5) {
      seen = rival.move;
      const isThreat = gap < MOVES[rival.move.id].reach + 0.35;
      if (isThreat && random() < tuning.read + (me.skills.speed - 0.5) * 0.3) {
        if (isStrike(rival.move.id) && MOVES[rival.move.id].part === 'head' && random() < 0.28) queue = ['slip'];
        else guard = 0.4;
      }
    }
    const isHurt = me.rocked > 0 || me.health.head < 25;
    const isHunting = rival.rocked > 0;
    if (think <= 0) {
      think = 0.35 + random() * 0.5;
      strafe = random() < 0.5 ? 0 : random() < 0.5 ? -1 : 1;
      range = isHunting ? 0.9 : isHurt ? 2.5 : me.stamina < 30 ? 2.2 : 1.15 + random() * 0.8;
    }
    if (wait <= 0 && queue.length === 0 && guard <= 0 && me.stamina > 18) {
      const grappling = me.skills.wrestling * 0.6 + me.skills.jiujitsu * 0.4 - me.skills.striking;
      if (random() < (me.skills.striking - 0.3) * 0.26 && me.stamina > 45) queue = [...(FLASHY[randomInt(random, 0, FLASHY.length - 1)] ?? [])];
      else if (gap < 1.7 && random() < 0.07 + grappling * 0.5 + (isHurt ? 0.12 : 0)) queue = [random() < 0.4 ? 'clinch' : 'takedown'];
      else queue = [...(COMBOS[randomInt(random, 0, COMBOS.length - 1)] ?? ['jab'])];
      // Às vezes encurta de propósito, para trabalhar colado.
      if (random() < (gap < 0.9 ? 0.4 : 0.05)) queue = [...(CLOSE[randomInt(random, 0, CLOSE.length - 1)] ?? [])];
      wait = (isHunting ? 0.12 : tuning.rest) * (0.6 + random() * 1.1) * (me.stamina < 40 ? 1.7 : 1);
    }
    const next = queue[0];
    const isReady = next !== undefined && (next === 'slip' || gap <= MOVES[next].reach);
    let move: MoveId | null = null;
    if (next && isReady && !me.move && me.stun <= 0) {
      move = next;
      queue.shift();
    }
    // Chega até o alcance do golpe escolhido: parar antes dele deixaria os dois se olhando para sempre.
    const goal = next && !isReady ? MOVES[next].reach - 0.16 : range;
    const toward = gap > goal + 0.12 ? 1 : gap < goal - 0.12 ? -0.8 : 0;
    const ux = (rival.x - me.x) / Math.max(gap, 0.01);
    const uz = (rival.z - me.z) / Math.max(gap, 0.01);
    // Sai da grade em vez de ficar encurralado.
    const edge = Math.hypot(me.x, me.z) > 3.5 && toward <= 0 ? 0.9 : 0;
    return {
      x: ux * toward - uz * strafe * 0.55 - (me.x / 4.3) * edge,
      z: uz * toward + ux * strafe * 0.55 - (me.z / 4.3) * edge,
      isBlocking: guard > 0 && !move,
      move,
      press: null,
    };
  }

  /** Agarrado: quem segura prensa, bate e derruba; quem está preso bate para abrir, inverte ou sai. */
  function tie({ clinch, ...combat }: Combat): Intent {
    const me = combat[side];
    const rival = combat[other(side)];
    queue = [];
    if (!clinch) return IDLE;
    if (rival.move && rival.move !== seen && isStrike(rival.move.id)) {
      seen = rival.move;
      if (random() < tuning.read * 0.8) guard = 0.35;
    }
    if (me.move || wait > 0 || guard > 0) return { ...IDLE, isBlocking: guard > 0 };
    wait = tuning.rest * (0.3 + random() * 0.8) + (me.stamina < 25 ? 0.7 : 0);
    const roll = random();
    const lean = me.skills.wrestling - me.skills.striking;
    const strike: MoveId = roll * 7 % 1 < 0.4 ? 'cKnee' : roll * 7 % 1 < 0.75 ? 'cPunch' : 'cElbow';
    if (clinch.holder !== side) return { ...IDLE, move: roll < 0.26 ? 'turn' : roll < 0.56 - lean * 0.3 ? 'breakOff' : strike };
    if (!clinch.isFence && roll < 0.34) return { ...IDLE, move: 'drive' };
    if (roll < 0.46 + lean * 0.5) return { ...IDLE, move: 'throw' };
    if (roll > 0.95 + lean * 0.3) return { ...IDLE, move: 'breakOff' };
    return { ...IDLE, move: random() < 0.2 ? 'cHeadKnee' : strike };
  }

  function grapple(combat: Combat): Intent {
    const { ground, submission } = combat;
    const me = combat[side];
    const rival = combat[other(side)];
    if (!ground) return IDLE;
    if (submission) {
      if (submission.answered[side] || submission.left > 0.95 - tuning.react - random() * 0.3) return IDLE;
      const isRight = random() < tuning.prompt + (me.skills.jiujitsu - 0.5) * 0.3;
      const wrong = DIRECTIONS.find((direction) => direction !== submission.prompt) ?? 'up';
      return { ...IDLE, press: isRight ? submission.prompt : wrong };
    }
    if (rival.move && rival.move !== seen && isStrike(rival.move.id)) {
      seen = rival.move;
      if (random() < tuning.read) guard = 0.45;
    }
    if (me.move || wait > 0 || guard > 0) return { ...IDLE, isBlocking: guard > 0 };
    wait = tuning.rest * (0.35 + random() * 0.9) + (me.stamina < 25 ? 0.8 : 0);
    const roll = random();
    if (roleOf(ground, side) === 'top') {
      const wantsSub = ground.position !== 'guard' && roll < 0.02 + me.skills.jiujitsu * 0.08;
      if (wantsSub) return { ...IDLE, move: 'topSub' };
      if (ground.position !== 'back' && roll < 0.42) return { ...IDLE, move: 'pass' };
      // Quem é de trocação prefere voltar em pé a ficar preso na guarda.
      if (ground.position === 'guard' && roll > 0.97 - Math.max(0, me.skills.striking - me.skills.jiujitsu) * 0.3) return { ...IDLE, move: 'backOut' };
      if (random() < 0.16) return { ...IDLE, move: 'gKnee' };
      return { ...IDLE, move: random() < 0.5 ? 'gPunch' : random() < 0.6 ? 'gElbow' : 'gHammer' };
    }
    if (ground.position === 'guard' && roll < me.skills.jiujitsu * 0.09) return { ...IDLE, move: 'bottomSub' };
    if (roll > 0.84) return { ...IDLE, move: ground.position === 'guard' && random() < 0.5 ? 'upKick' : 'bElbow' };
    return { ...IDLE, move: roll < 0.62 ? 'getUp' : 'sweep' };
  }

  return (combat, dt) => {
    wait -= dt;
    think -= dt;
    guard -= dt;
    plan = combat.ground ? grapple(combat) : combat.clinch ? tie(combat) : stand(combat);
    return plan;
  };
}
