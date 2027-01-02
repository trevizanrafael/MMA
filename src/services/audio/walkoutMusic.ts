import type { Side } from '../../domain/fight/ending';
import { burst, getMixer, tone } from './arenaAudio';

interface Song {
  /** Segundos por semicolcheia. */
  step: number;
  kicks: readonly number[];
  claps: readonly number[];
  /** Semitons acima do tom, por semicolcheia; null é pausa. */
  bass: readonly (number | null)[];
  root: number;
}

/** Duas batidas do próprio jogo: uma arrastada e pesada, outra mais acelerada. */
const SONGS: Record<Side, Song> = {
  blue: {
    step: 60 / 84 / 4, kicks: [0, 3, 8, 11], claps: [4, 12], root: 43.65,
    bass: [0, null, null, 0, null, null, 3, null, 0, null, null, 0, 5, null, 3, null],
  },
  red: {
    step: 60 / 98 / 4, kicks: [0, 4, 8, 10, 12], claps: [4, 12], root: 49,
    bass: [0, null, 0, null, 0, null, 3, 5, 0, null, 0, null, 7, null, 5, 3],
  },
};
/** Quanto do som fica agendado à frente, em segundos. */
const AHEAD = 0.15;

/** Música da caminhada. Agendada a cada quadro: se a cena para, ela para junto. */
export class WalkoutMusic {
  private side: Side | null = null;
  private next = 0;
  private step = 0;

  tick(side: Side) {
    const mixer = getMixer();
    if (!mixer) return;
    const now = mixer.context.currentTime;
    if (side !== this.side || this.next < now) {
      if (side !== this.side) this.step = 0;
      this.side = side;
      this.next = now + 0.02;
    }
    const song = SONGS[side];
    while (this.next < now + AHEAD) {
      const beat = this.step % 16;
      const at = this.next;
      if (song.kicks.includes(beat)) tone(mixer, { from: 130, to: 40, seconds: 0.26, gain: 0.6, at });
      if (song.claps.includes(beat)) burst(mixer, 3200, 0.16, 0.22, at);
      if (beat % 2 === 0) burst(mixer, 9000, 0.03, 0.06, at);
      const note = song.bass[beat];
      if (typeof note === 'number') {
        const pitch = song.root * 2 ** (note / 12);
        tone(mixer, { from: pitch * 2, to: pitch * 1.99, seconds: song.step * 2.2, gain: 0.16, type: 'sawtooth', at });
        tone(mixer, { from: pitch, to: pitch * 0.995, seconds: song.step * 2.4, gain: 0.3, at });
      }
      this.step += 1;
      this.next += song.step;
    }
  }
}
