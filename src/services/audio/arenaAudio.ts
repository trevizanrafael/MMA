// Todo som é sintetizado aqui, com a Web Audio API: não há arquivo de áudio de terceiros.

export type Sound = 'move' | 'confirm' | 'hit' | 'block' | 'swing' | 'heavy' | 'crushing' | 'heart' | 'boom' | 'bell';

const NOISE_SECONDS = 3;
const MASTER_GAIN = 0.5;
const CROWD_GAIN = 0.32;
/** Corte do filtro, em hertz: ouvido normal e ouvido de quem levou uma pancada. */
const CLEAR = 20000;
const MUFFLED = 380;

interface Mixer {
  context: AudioContext;
  output: GainNode;
  noise: AudioBuffer;
  crowd: GainNode;
  /** Abafa tudo quando o jogador está balançado. */
  ears: BiquadFilterNode;
}

let mixer: Mixer | null = null;
let isEnabled = true;

function createNoise(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * NOISE_SECONDS, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  return buffer;
}

/** Torcida: ruído filtrado na faixa da voz, ondulando devagar para não soar como chuveiro. */
function createCrowd(context: AudioContext, noise: AudioBuffer, output: AudioNode): GainNode {
  const level = new GainNode(context, { gain: 0 });
  level.connect(output);
  for (const [frequency, rate, wave] of [[480, 0.83, 0.23], [900, 1.07, 0.37], [1700, 0.94, 0.61]] as const) {
    const source = new AudioBufferSourceNode(context, { buffer: noise, loop: true, playbackRate: rate });
    const voice = new BiquadFilterNode(context, { type: 'bandpass', frequency, Q: 1.4 });
    const swell = new GainNode(context, { gain: 0.6 });
    const drift = new OscillatorNode(context, { frequency: wave });
    drift.connect(new GainNode(context, { gain: 0.3 })).connect(swell.gain);
    source.connect(voice).connect(swell).connect(level);
    source.start();
    drift.start();
  }
  return level;
}

/** O navegador só libera áudio depois de um toque ou tecla; antes disso, fica em silêncio. */
export function getMixer(): Mixer | null {
  if (!isEnabled || typeof AudioContext === 'undefined' || !navigator.userActivation?.hasBeenActive) return null;
  if (!mixer) {
    const context = new AudioContext();
    const output = new GainNode(context, { gain: MASTER_GAIN });
    const ears = new BiquadFilterNode(context, { type: 'lowpass', frequency: CLEAR });
    output.connect(ears).connect(new DynamicsCompressorNode(context)).connect(context.destination);
    const noise = createNoise(context);
    mixer = { context, output, noise, ears, crowd: createCrowd(context, noise, output) };
  }
  if (mixer.context.state === 'suspended') void mixer.context.resume();
  return mixer;
}

interface Tone {
  from: number;
  to: number;
  seconds: number;
  gain: number;
  type?: OscillatorType;
  /** Quando tocar, no relógio do áudio; sem valor, agora. */
  at?: number;
}

export function tone({ context, output }: Mixer, { from, to, seconds, gain, type = 'sine', at: now = context.currentTime }: Tone) {
  const oscillator = new OscillatorNode(context, { type, frequency: from });
  const envelope = new GainNode(context, { gain });
  oscillator.frequency.setValueAtTime(from, now);
  envelope.gain.setValueAtTime(gain, now);
  oscillator.frequency.exponentialRampToValueAtTime(to, now + seconds);
  envelope.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  oscillator.connect(envelope).connect(output);
  oscillator.start(now);
  oscillator.stop(now + seconds);
}

export function burst({ context, output, noise }: Mixer, frequency: number, seconds: number, gain: number, now = context.currentTime) {
  const source = new AudioBufferSourceNode(context, { buffer: noise });
  const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency });
  const envelope = new GainNode(context, { gain });
  envelope.gain.setValueAtTime(gain, now);
  envelope.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  source.connect(filter).connect(envelope).connect(output);
  source.start(now, Math.random());
  source.stop(now + seconds);
}

const SOUNDS: Record<Sound, (mixer: Mixer) => void> = {
  move: (m) => tone(m, { from: 520, to: 380, seconds: 0.05, gain: 0.07, type: 'triangle' }),
  confirm: (m) => {
    tone(m, { from: 190, to: 62, seconds: 0.18, gain: 0.45 });
    burst(m, 2600, 0.05, 0.14);
  },
  hit: (m) => {
    tone(m, { from: 150, to: 55, seconds: 0.14, gain: 0.55 });
    burst(m, 1500, 0.09, 0.5);
  },
  block: (m) => {
    tone(m, { from: 120, to: 70, seconds: 0.08, gain: 0.3 });
    burst(m, 700, 0.07, 0.32);
  },
  swing: (m) => burst(m, 900, 0.11, 0.09),
  heavy: (m) => {
    tone(m, { from: 170, to: 36, seconds: 0.4, gain: 0.9 });
    burst(m, 2400, 0.16, 0.8);
  },
  // Estalo seco por cima de um grave comprido.
  crushing: (m) => {
    tone(m, { from: 210, to: 30, seconds: 0.6, gain: 1 });
    tone(m, { from: 900, to: 140, seconds: 0.07, gain: 0.3, type: 'square' });
    burst(m, 5200, 0.05, 0.9);
    burst(m, 1300, 0.28, 0.8);
  },
  heart: (m) => {
    const now = m.context.currentTime;
    tone(m, { from: 72, to: 40, seconds: 0.16, gain: 0.95, at: now });
    tone(m, { from: 62, to: 36, seconds: 0.2, gain: 0.7, at: now + 0.19 });
  },
  boom: (m) => {
    tone(m, { from: 95, to: 28, seconds: 1.3, gain: 0.9 });
    burst(m, 420, 0.9, 0.5);
  },
  bell: (m) => {
    for (const [frequency, gain] of [[820, 0.2], [1390, 0.11], [2210, 0.06]] as const) {
      tone(m, { from: frequency, to: frequency * 0.995, seconds: 1.5, gain });
    }
  },
};

export function playSound(sound: Sound): void {
  const active = getMixer();
  if (active) SOUNDS[sound](active);
}

/** Volume da torcida, de 0 a 1. */
export function setCrowd(level: number, seconds = 0.6): void {
  const active = level > 0 ? getMixer() : mixer;
  active?.crowd.gain.setTargetAtTime(level * CROWD_GAIN, active.context.currentTime, seconds / 3);
}

/** A torcida reage a um golpe e volta ao normal. */
export function cheer(level: number): void {
  const active = getMixer();
  if (!active) return;
  const now = active.context.currentTime;
  active.crowd.gain.setTargetAtTime(level * CROWD_GAIN, now, 0.05);
  active.crowd.gain.setTargetAtTime(0.42 * CROWD_GAIN, now + 0.5, 0.5);
}

export function setMuffled(isMuffled: boolean): void {
  const frequency = isMuffled ? MUFFLED : CLEAR;
  mixer?.ears.frequency.setTargetAtTime(frequency, mixer.context.currentTime, isMuffled ? 0.03 : 0.25);
}

export function setSoundEnabled(enabled: boolean): void {
  isEnabled = enabled;
  if (!enabled) setCrowd(0, 0.1);
}
