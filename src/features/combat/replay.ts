import { MOVES } from '../../domain/combat/moves';
import { other, type Combat, type CombatEvent } from '../../domain/combat/state';
import type { Side } from '../../domain/fight/ending';
import type { Mood } from './render/animator';
import type { FightScene } from './render/fightScene';

const KEPT_SECONDS = 1.3;
/** Quanto da queda aparece depois do último golpe. */
const AFTER_SECONDS = 1.1;
const SLOW = 0.42;
/** No instante do golpe, o tempo quase para. */
const SLOWEST = 0.14;
const AROUND_HIT = 0.22;

interface Frame {
  combat: Combat;
  events: readonly CombatEvent[];
  seconds: number;
}

/** Guarda os últimos instantes da luta, para mostrar de novo o golpe que acabou com ela. */
export class Recorder {
  private frames: Frame[] = [];

  push(combat: Combat, events: readonly CombatEvent[], seconds: number) {
    // Sem o histórico dos rounds: o replay só precisa dos corpos.
    this.frames.push({ combat: structuredClone({ ...combat, history: [], finish: null }), events, seconds });
    let total = this.frames.reduce((sum, frame) => sum + frame.seconds, 0);
    while (total > KEPT_SECONDS && this.frames.length > 1) total -= this.frames.shift()?.seconds ?? 0;
  }

  clear() {
    this.frames = [];
  }

  play(scene: FightScene, loser: Side): Replay | null {
    return this.frames.length > 1 ? new Replay(scene, this.frames, loser) : null;
  }
}

const FIGHTING: Record<Side, Mood> = { red: 'fight', blue: 'fight' };

export class Replay {
  private index = 0;
  private spent = 0;
  private after = 0;
  private left: number;

  constructor(
    private readonly scene: FightScene,
    private readonly frames: readonly Frame[],
    private readonly loser: Side,
  ) {
    this.left = frames.reduce((sum, frame) => sum + frame.seconds, 0);
    const first = frames[0];
    if (first) {
      scene.resetPlaces(first.combat);
      scene.settle(first.combat, FIGHTING, 0.5);
      scene.view.cut(0.75);
    }
  }

  /** Avança e desenha. Devolve false quando acabou. */
  tick(real: number, onEvent: (event: CombatEvent) => void): boolean {
    const last = this.frames.at(-1);
    if (!last || this.after > AFTER_SECONDS) return false;
    const isNearHit = this.left < AROUND_HIT && this.after < AROUND_HIT;
    const shown = real * (isNearHit ? SLOWEST : SLOW);
    this.left -= shown;
    this.spent += shown;
    let frame = this.frames[this.index];
    while (frame && this.spent >= frame.seconds) {
      this.spent -= frame.seconds;
      frame.events.forEach(onEvent);
      this.index += 1;
      frame = this.frames[this.index];
    }
    if (frame) this.scene.render(frame.combat, FIGHTING, 'replay', shown);
    else {
      this.after += shown;
      // Quem bateu termina o movimento em vez de congelar no impacto.
      const winner = last.combat[other(this.loser)];
      if (winner.move) winner.move.time += shown;
      if (winner.move && winner.move.time > MOVES[winner.move.id].total) winner.move = null;
      this.scene.render(last.combat, { ...FIGHTING, [this.loser]: 'out' }, this.after > 0.25 ? 'fallen' : 'replay', shown);
    }
    return true;
  }
}
