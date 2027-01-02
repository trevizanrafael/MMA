import type { Rgb } from './render/skinTexture';

const SIZE = 48;
const MIN_PIXELS = 60;

/** Cor que parece pele: avermelhada, sem ser cinza nem estourada. */
const isSkinLike = (red: number, green: number, blue: number) =>
  red > 55 && red < 250 && red > green && green > blue * 0.95 && red - blue > 14 && red - blue < 120 && green > red * 0.5;

/** Tom da pele iluminada no alto do centro da foto, onde fica o rosto. null se não der para saber. */
export function toneFrom(pixels: Uint8ClampedArray): Rgb | null {
  const found: Rgb[] = [];
  for (let at = 0; at < pixels.length; at += 4) {
    const [red = 0, green = 0, blue = 0, alpha = 0] = pixels.subarray(at, at + 4);
    if (alpha > 200 && isSkinLike(red, green, blue)) found.push([red, green, blue]);
  }
  if (found.length < MIN_PIXELS) return null;
  found.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  return found[Math.floor(found.length * 0.78)] ?? null;
}

export async function readPhotoTone(url: string | null): Promise<Rgb | null> {
  if (!url) return null;
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    const { naturalWidth: width, naturalHeight: height } = image;
    context.drawImage(image, width * 0.3, height * 0.1, width * 0.4, height * 0.4, 0, 0, SIZE, SIZE);
    return toneFrom(context.getImageData(0, 0, SIZE, SIZE).data);
  } catch {
    return null;
  }
}
