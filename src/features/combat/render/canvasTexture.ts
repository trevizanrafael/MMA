import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

export function paintTexture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void, isTiled = false): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Este navegador não desenha em canvas');
  paint(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  if (isTiled) texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** Ruído com semente fixa, para o cenário ser sempre o mesmo. */
export function createNoise(start: number): () => number {
  let state = start;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
