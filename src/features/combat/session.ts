import { createBrain, EDGES, type Level } from '../../domain/combat/ai';
import { STEP, stepCombat } from '../../domain/combat/combat';
import { createCombat, startRound, type Combat, type CombatEvent, type Corner, type Intent } from '../../domain/combat/state';
import type { Side } from '../../domain/fight/ending';
import { createRandom } from '../../domain/random/random';
import { playSound, setCrowd } from '../../services/audio/arenaAudio';
import { separate } from './aftermath';
import type { FightControls, Stance } from './controls';
import { Entrance } from './entrance';
import type { EntranceCue } from './entranceScript';
import type { Mood } from './render/animator';
import type { Shot } from './render/fightCamera';
import type { FighterLook } from './render/fighterModel';
import { FightScene, type Venue } from './render/fightScene';
import { Recorder, type Replay } from './replay';
import { calloutOf, snapshotOf, type Callout, type Snapshot } from './snapshot';

export interface SessionSetup {
  canvas: HTMLCanvasElement;
  corners: Record<Side, Corner>;
  looks: Record<Side, FighterLook>;
  /** Nomes nos telões das entradas. */
  names: Record<Side, string>;
  rounds: 3 | 5;
  venue: Venue;
  controls: FightControls;
  isStill: boolean;
  onChange: (snapshot: Snapshot) => void;
  onCallout: (callout: Callout) => void;
  onEntrance: (cue: EntranceCue) => void;
}

const MAX_FRAME = 0.1;
/** A entrada é só cena: em aparelho lento, pula quadros em vez de arrastar. */
const MAX_ENTRANCE_FRAME = 0.5;
const PUBLISH_EVERY = 0.07;
const SLOW_FRAME = 1 / 32;
/** Segundos entre o golpe final e o resultado na tela. */
const FINISH_SECONDS = 4.2;
/** Quando há replay, ele entra mais cedo. */
const REPLAY_AFTER = 2.8;

/** Uma luta em andamento: junta comandos, motor, cena e som, quadro a quadro. */
export class FightSession {
  private readonly combat: Combat;
  private readonly random = createRandom(Math.floor(Math.random() * 2 ** 32));
  private brain: ReturnType<typeof createBrain>;
  private phase: Snapshot['phase'] = 'ready';
  private isPaused = false;
  private frame = 0;
  private last = 0;
  private pending = 0;
  private published = 0;
  private freeze = 0;
  private ended = 0;
  private slowFrames = 0;
  private readonly recorder = new Recorder();
  private replay: Replay | null = null;
  private entrance: Entrance | null = null;
  private readonly observer: ResizeObserver;

  static async create(setup: SessionSetup): Promise<FightSession> {
    await document.fonts.load('italic 800 40px "Barlow Condensed"');
    const combat = createCombat(setup.corners.red, setup.corners.blue, setup.rounds, 60);
    const { canvas, looks, names, venue, isStill } = setup;
    const isSmall = window.matchMedia('(pointer: coarse)').matches;
    const scene = await FightScene.create({ canvas, looks, names, combat, venue, isStill, quality: isSmall ? 'low' : 'high' });
    return new FightSession(setup, combat, scene);
  }

  private constructor(
    private readonly setup: SessionSetup,
    combat: Combat,
    private readonly scene: FightScene,
  ) {
    this.combat = combat;
    this.brain = createBrain('blue', 'normal', this.random);
    const { canvas } = setup;
    this.observer = new ResizeObserver(() => scene.resize(canvas.clientWidth, canvas.clientHeight));
    this.observer.observe(canvas);
    scene.resize(canvas.clientWidth, canvas.clientHeight);
    this.frame = requestAnimationFrame(this.tick);
  }

  begin(level: Level, roundSeconds: number) {
    this.brain = createBrain('blue', level, this.random);
    this.combat.pace = 300 / roundSeconds;
    this.combat.blue.edge = EDGES[level];
    // Com movimento reduzido, vai direto para o gongo.
    if (this.setup.isStill) return this.openRound();
    this.entrance = new Entrance(this.scene, this.combat, this.setup.venue, this.setup.onEntrance);
    // O primeiro quadro pode demorar: o nome já aparece antes dele.
    this.setup.onEntrance({ kind: 'walk', side: 'blue' });
    this.phase = 'entrance';
    this.publish();
  }

  /** Fim da entrada, sozinha ou pulada. */
  endEntrance() {
    if (!this.entrance) return;
    this.entrance.end();
    this.entrance = null;
    this.openRound();
  }

  nextRound() {
    startRound(this.combat);
    this.scene.resetPlaces(this.combat);
    this.openRound();
  }

  private openRound() {
    this.setup.controls.release();
    this.recorder.clear();
    this.phase = 'fight';
    this.setup.onCallout({ text: `Round ${this.combat.round}`, side: null, isBig: true });
    playSound('bell');
    setCrowd(0.45);
    this.publish();
  }

  setPaused(isPaused: boolean) {
    this.isPaused = isPaused;
    this.setup.controls.release();
    if (this.phase === 'fight') setCrowd(isPaused ? 0.12 : 0.4);
  }

  private get stance(): Stance {
    const { ground } = this.combat;
    if (!ground) return 'standing';
    return ground.top === 'red' ? 'top' : 'bottom';
  }

  private readIntent(): Intent {
    const { controls } = this.setup;
    const { right } = this.scene.view;
    const { x, y } = controls.stick;
    const isReady = this.combat.red.stun <= 0;
    return {
      // Para longe da câmera é a direita dela girada um quarto de volta.
      x: right.x * x + right.z * y,
      z: right.z * x - right.x * y,
      isBlocking: controls.isBlocking,
      move: controls.takeMove(this.stance, isReady),
      press: controls.takeDirection(),
    };
  }

  private handle(event: CombatEvent) {
    this.scene.show(event);
    if (event.type === 'hit') {
      playSound(event.isBlocked ? 'block' : event.isHeavy ? 'heavy' : 'hit');
      if (event.isHeavy) this.freeze = 0.075;
    } else if (event.type === 'miss') playSound('swing');
    else if (event.type === 'knockdown' || event.type === 'finish') {
      this.freeze = 0.12;
      playSound('boom');
      setCrowd(1, 0.15);
    } else if (event.type === 'takedown' || event.type === 'thrown' || event.type === 'reversal') {
      playSound('heavy');
      setCrowd(0.8, 0.3);
    } else if (event.type === 'roundEnd') playSound('bell');
    const callout = calloutOf(event);
    if (callout) this.setup.onCallout(callout);
  }

  private step(seconds: number) {
    const events = this.advance(seconds);
    this.recorder.push(this.combat, events, seconds);
  }

  private advance(seconds: number): CombatEvent[] {
    const happened: CombatEvent[] = [];
    this.pending += seconds;
    while (this.pending >= STEP) {
      this.pending -= STEP;
      const intents = { red: this.readIntent(), blue: this.brain(this.combat, STEP) };
      for (const event of stepCombat(this.combat, intents, this.random)) {
        happened.push(event);
        this.handle(event);
      }
      if (this.combat.finish) this.phase = 'ending';
      else if (this.combat.isResting) this.phase = 'corner';
      if (this.phase !== 'fight') {
        this.pending = 0;
        setCrowd(this.phase === 'ending' ? 1 : 0.3, 0.4);
        this.publish();
        break;
      }
    }
    return happened;
  }

  private get moods(): Record<Side, Mood> {
    const { finish } = this.combat;
    if (this.phase === 'corner') return { red: 'rest', blue: 'rest' };
    if (!finish) return { red: 'fight', blue: 'fight' };
    // Na decisão, os dois esperam as papeletas.
    if (!finish.winner || finish.ending.method === 'decision') return { red: 'rest', blue: 'rest' };
    const isOut = finish.ending.method === 'ko' || finish.ending.method === 'tko';
    const lost = isOut ? 'out' : 'beaten';
    return finish.winner === 'red' ? { red: 'victory', blue: lost } : { red: lost, blue: 'victory' };
  }

  private get shot(): Shot {
    if (this.phase === 'ending' || this.phase === 'over') return 'finish';
    return this.phase === 'fight' ? 'fight' : 'corner';
  }

  private readonly tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const passed = (now - (this.last || now)) / 1000;
    const real = Math.min(MAX_FRAME, passed);
    this.last = now;
    if (this.isPaused) return;
    this.watchSpeed(real);
    if (this.entrance) {
      if (!this.entrance.tick(Math.min(MAX_ENTRANCE_FRAME, passed))) this.endEntrance();
      return;
    }
    let shown = real;
    if (this.phase === 'fight') {
      this.setup.controls.pollPad(navigator.getGamepads?.().find((pad) => pad?.connected) ?? null);
      if (this.freeze > 0) {
        // Um tranco no impacto: o tempo quase para por um instante.
        this.freeze -= real;
        shown = real * 0.12;
      } else this.step(real);
    } else if (this.phase === 'ending') {
      this.ended += real;
      separate(this.combat, shown);
      if (!this.setup.isStill && this.ended < 1.5) shown = real * 0.28;
      const loser = this.knockedOut;
      if (loser && this.ended > REPLAY_AFTER) {
        this.replay = this.recorder.play(this.scene, loser);
        this.phase = this.replay ? 'replay' : 'over';
        this.publish();
      } else if (this.ended > FINISH_SECONDS) this.conclude();
    }
    if (this.replay) {
      if (!this.replay.tick(real, (event) => this.showAgain(event))) this.conclude();
      return;
    }
    this.scene.render(this.combat, this.moods, this.shot, shown);
    this.published += real;
    if (this.published >= PUBLISH_EVERY) this.publish();
  };

  /** Canto nocauteado, quando vale a pena rever o golpe. */
  private get knockedOut(): Side | null {
    const { finish } = this.combat;
    if (!finish?.winner || this.setup.isStill) return null;
    if (finish.ending.method !== 'ko' && finish.ending.method !== 'tko') return null;
    return finish.winner === 'red' ? 'blue' : 'red';
  }

  private showAgain(event: CombatEvent) {
    this.scene.show(event);
    if (event.type === 'hit') playSound(event.isHeavy ? 'heavy' : 'hit');
  }

  /** Fecha a luta: volta da repetição, se houver, para a comemoração e o resultado. */
  conclude() {
    this.phase = 'over';
    if (this.replay) {
      this.replay = null;
      this.scene.resetPlaces(this.combat);
      this.scene.settle(this.combat, this.moods, 2.5);
      this.scene.view.cut();
    }
    this.publish();
  }

  /** Aparelho que não acompanha perde os efeitos caros, nunca os quadros. */
  private watchSpeed(real: number) {
    this.slowFrames = real > SLOW_FRAME ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames < 45) return;
    this.slowFrames = 0;
    this.scene.simplify();
  }

  private publish() {
    this.published = 0;
    this.setup.onChange(snapshotOf(this.combat, this.phase, this.setup.controls.isShifted));
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.scene.dispose();
    setCrowd(0, 0.8);
  }
}
