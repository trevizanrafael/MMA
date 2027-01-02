import { MODELS, type BodySex } from './bodyData';

export type Rgb = readonly [number, number, number];
export interface Grooming {
  tone: Rgb;
  hairColor: Rgb;
  /** 0 a 1: cabeça raspada até cabelo cheio, e sem barba até barba cheia. */
  scalp: number;
  beard: number;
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

/** Cabelo rente, barba e sobrancelha, com fios irregulares em vez de mancha chapada. */
function hairLayer(masks: HTMLImageElement, { hairColor, scalp, beard }: Grooming): HTMLCanvasElement {
  const layer = canvasOf(MASK_SIZE);
  layer.drawImage(masks, 0, 0, MASK_SIZE, MASK_SIZE);
  const pixels = layer.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
  const { data } = pixels;
  let noise = 7;
  for (let at = 0; at < data.length; at += 4) {
    noise = (noise * 16807) % 2147483647;
    const grain = 0.72 + 0.28 * (noise / 2147483647);
    const cover = Math.max((data[at] ?? 0) * scalp, (data[at + 1] ?? 0) * beard, (data[at + 2] ?? 0) * 0.85);
    data[at] = hairColor[0];
    data[at + 1] = hairColor[1];
    data[at + 2] = hairColor[2];
    data[at + 3] = 255 * (cover / 255) ** 0.7 * grain;
  }
  layer.putImageData(pixels, 0, 0);
  return layer.canvas;
}

/** Pele do atleta: mistura as texturas clara e escura e ajusta ao tom pedido. */
export async function paintSkin(sex: BodySex, grooming: Grooming): Promise<HTMLCanvasElement> {
  const [light, dark, masks] = await Promise.all(['light', 'dark', 'masks'].map((kind) => loadImage(`${sex}-${kind}.webp`)));
  if (!light || !dark || !masks) throw new Error('Textura de pele incompleta');
  const { tone } = grooming;
  const mix = Math.min(1, Math.max(0, (luminance(LIGHT) - luminance(tone)) / (luminance(LIGHT) - luminance(DARK))));
  const skin = canvasOf(SIZE);
  skin.drawImage(light, 0, 0, SIZE, SIZE);
  skin.globalAlpha = mix;
  skin.drawImage(dark, 0, 0, SIZE, SIZE);
  skin.globalAlpha = 1;
  // O que falta para o tom exato entra como luz colorida suave, sem apagar o relevo.
  skin.globalCompositeOperation = 'color';
  skin.fillStyle = css(tone, 0.3);
  skin.fillRect(0, 0, SIZE, SIZE);
  skin.globalCompositeOperation = 'source-over';
  skin.drawImage(hairLayer(masks, grooming), 0, 0, SIZE, SIZE);
  return skin.canvas;
}
