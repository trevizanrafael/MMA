import { isImageData } from './imageData';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp'];
export const ACCEPTED_IMAGES = ACCEPTED.join(',');
const MAX_FILE_BYTES = 15_000_000;
const MAX_SIDE = 12_000;
const PHOTO_SIDE = 480;
const LOGO_SIDE = 256;

export type ImageProblem = 'type' | 'size' | 'broken';
export class ImageError extends Error {
  readonly problem: ImageProblem;
  constructor(problem: ImageProblem) {
    super(problem);
    this.problem = problem;
  }
}

/** Decodifica no próprio navegador; nada é enviado para fora. */
export async function openImage(file: File): Promise<ImageBitmap> {
  if (!ACCEPTED.includes(file.type)) throw new ImageError('type');
  if (file.size > MAX_FILE_BYTES) throw new ImageError('size');
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ImageError('broken');
  });
  if (Math.max(bitmap.width, bitmap.height) > MAX_SIDE) throw new ImageError('size');
  return bitmap;
}

function encode(side: number, draw: (context: CanvasRenderingContext2D) => void, isPhoto: boolean): string {
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d');
  if (!context) throw new ImageError('broken');
  context.imageSmoothingQuality = 'high';
  draw(context);
  // Navegador que não grava WebP devolve PNG, grande demais para foto: aí vai em JPEG.
  let data = canvas.toDataURL('image/webp', 0.86);
  if (isPhoto && !data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', 0.86);
  if (!isImageData(data)) throw new ImageError('broken');
  return data;
}

/** Enquadramento da foto: zoom a partir de 1 e posição de 0 a 1 em cada eixo. */
export interface Framing {
  zoom: number;
  x: number;
  y: number;
}
export const INITIAL_FRAMING: Framing = { zoom: 1, x: 0.5, y: 0.2 };

export function framePhoto(bitmap: ImageBitmap, { zoom, x, y }: Framing): string {
  const side = Math.min(bitmap.width, bitmap.height) / zoom;
  const left = (bitmap.width - side) * x;
  const top = (bitmap.height - side) * y;
  return encode(PHOTO_SIDE, (context) => context.drawImage(bitmap, left, top, side, side, 0, 0, PHOTO_SIDE, PHOTO_SIDE), true);
}

/** O logo entra inteiro, centralizado, com fundo transparente. */
export function shrinkLogo(bitmap: ImageBitmap): string {
  const scale = LOGO_SIDE / Math.max(bitmap.width, bitmap.height);
  const width = bitmap.width * scale;
  const height = bitmap.height * scale;
  return encode(
    LOGO_SIDE,
    (context) => context.drawImage(bitmap, (LOGO_SIDE - width) / 2, (LOGO_SIDE - height) / 2, width, height),
    false,
  );
}
