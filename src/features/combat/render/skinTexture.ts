import type { BodySex } from './bodyData';
import { MODELS } from './modelFile';

export type Rgb = readonly [number, number, number];
export interface Grooming {
  tone: Rgb;
  hairColor: Rgb;
  /** 0 a 1: cabeça raspada até cabelo cheio, e sem barba até barba cheia. */
  scalp: number;
  beard: number;
  /** Sem valor, a mesma cor do cabelo. */
  beardColor?: Rgb;
  browColor?: Rgb;
  /** Desenho próprio de cabelo, barba e sobrancelha; sem valor, o padrão do corpo. */
  masks?: string;
  /** Desenho das tatuagens, no mesmo mapa da pele. */
  tattoo?: string;
}

export interface PaintedSkin {
  skin: HTMLCanvasElement;
  /** Onde há cabelo (vermelho), barba (verde) e sobrancelha (azul), já na medida deste atleta. */
  masks: HTMLCanvasElement;
}

const SIZE = 2048;
const MASK_SIZE = 1024;
/** Tons médios das duas texturas de pele; entre eles, as duas se misturam. */
const LIGHT: Rgb = [206, 156, 128];
const DARK: Rgb = [104, 68, 50];
const luminance = ([r, g, b]: Rgb) => 0.3 * r + 0.59 * g + 0.11 * b;
const css = ([r, g, b]: Rgb, alpha = 1) => `rgb(${r} ${g} ${b} / ${alpha})`;

export const loadImage = (file: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Textura indisponível: ${file}`));
    image.src = MODELS + file;
  });

function canvasOf(size: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: size === MASK_SIZE });
  if (!context) throw new Error('Este navegador não desenha em canvas');
  return context;
}

/** Cobertura de pelo deste atleta, e a mesma coisa pintada rente à pele com fios irregulares. */
function hairLayers(source: HTMLImageElement, { hairColor, beardColor = hairColor, browColor = hairColor, scalp, beard }: Grooming) {
  const masks = canvasOf(MASK_SIZE);
  masks.drawImage(source, 0, 0, MASK_SIZE, MASK_SIZE);
  const cover = masks.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
  const painted = new ImageData(MASK_SIZE, MASK_SIZE);
  let noise = 7;
  for (let at = 0; at < cover.data.length; at += 4) {
    noise = (noise * 16807) % 2147483647;
    const grain = 0.72 + 0.28 * (noise / 2147483647);
    const hair = (cover.data[at] ?? 0) * scalp;
    const face = (cover.data[at + 1] ?? 0) * beard;
    cover.data[at] = hair;
    cover.data[at + 1] = face;
    const most = Math.max(hair, face, (cover.data[at + 2] ?? 0) * 0.85);
    if (most < 2) continue;
    painted.data.set(face === most ? beardColor : hair === most ? hairColor : browColor, at);
    painted.data[at + 3] = 235 * (most / 255) ** 0.85 * grain;
  }
  masks.putImageData(cover, 0, 0);
  const layer = canvasOf(MASK_SIZE);
  layer.putImageData(painted, 0, 0);
  return { masks: masks.canvas, painted: layer.canvas };
}

/** Pele do atleta: mistura as texturas clara e escura e ajusta ao tom pedido. */
export async function paintSkin(sex: BodySex, grooming: Grooming): Promise<PaintedSkin> {
  const [light, dark, source, tattoo] = await Promise.all([
    loadImage(`${sex}-light.webp`),
    loadImage(`${sex}-dark.webp`),
    loadImage(grooming.masks ?? `${sex}-masks.webp`),
    grooming.tattoo ? loadImage(grooming.tattoo) : null,
  ]);
  const { tone } = grooming;
  const mix = Math.min(1, Math.max(0, (luminance(LIGHT) - luminance(tone)) / (luminance(LIGHT) - luminance(DARK))));
  const skin = canvasOf(SIZE);
  skin.drawImage(light, 0, 0, SIZE, SIZE);
  skin.globalAlpha = mix;
  skin.drawImage(dark, 0, 0, SIZE, SIZE);
  skin.globalAlpha = 1;
  // O que falta para o tom exato: matiz por cima e sombra por igual, sem apagar o relevo.
  skin.globalCompositeOperation = 'color';
  skin.fillStyle = css(tone, 0.45);
  skin.fillRect(0, 0, SIZE, SIZE);
  const reached = LIGHT.map((light, channel) => light + ((DARK[channel] ?? 0) - light) * mix);
  skin.globalCompositeOperation = 'multiply';
  skin.fillStyle = `rgb(${tone.map((value, channel) => Math.min(255, Math.round((255 * value) / (reached[channel] ?? 255)))).join(' ')})`;
  skin.fillRect(0, 0, SIZE, SIZE);
  // Tinta debaixo da pele: escurece o tom em vez de cobrir.
  if (tattoo) skin.drawImage(tattoo, 0, 0, SIZE, SIZE);
  skin.globalCompositeOperation = 'source-over';
  const { masks, painted } = hairLayers(source, grooming);
  skin.drawImage(painted, 0, 0, SIZE, SIZE);
  return { skin: skin.canvas, masks };
}
