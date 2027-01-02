import type { Combat } from '../../domain/combat/state';
import { playSound, setCrowd } from '../../services/audio/arenaAudio';
import { WalkoutMusic } from '../../services/audio/walkoutMusic';
import { stagingAt, type EntranceCue } from './entranceScript';
import type { FightScene, Venue } from './render/fightScene';

/** Passa a entrada na tela. Não mexe na luta: só posiciona uma cópia dela. */
export class Entrance {
  private time = 0;
  private shot = -1;
  private kind: EntranceCue['kind'] | null = null;
  private readonly music = new WalkoutMusic();

  constructor(
    private readonly scene: FightScene,
    private readonly combat: Combat,
    private readonly venue: Venue,
    private readonly onCue: (cue: EntranceCue) => void,
  ) {}

  /** Avança e desenha. Devolve false quando acabou. */
  tick(real: number): boolean {
    const staging = stagingAt(this.time, this.venue);
    if (!staging) return false;
    this.time += real;
    const { cue, actors, shot } = staging;
    const isCut = shot !== this.shot;
    if (isCut || cue.kind !== this.kind) this.announce(cue, isCut);
    this.shot = shot;
    this.kind = cue.kind;
    // No quintal, sem caixa de som.
    if (cue.side && this.venue === 'arena') this.music.tick(cue.side);
    const posed: Combat = {
      ...this.combat,
      red: { ...this.combat.red, x: actors.red.x, z: 0 },
      blue: { ...this.combat.blue, x: actors.blue.x, z: 0 },
    };
    this.scene.renderEntrance(posed, staging, isCut, real);
    return true;
  }

  private announce(cue: EntranceCue, isCut: boolean) {
    this.onCue(cue);
    if (cue.kind === 'walk' && isCut && this.shot % 2 !== 0) playSound('boom');
    setCrowd({ walk: 0.55, salute: 0.95, faceOff: 0.7 }[cue.kind], 0.5);
  }

  end() {
    this.scene.endEntrance(this.combat);
  }
}
