/** Imagem gravada dentro do save, já reduzida pelo jogo: raster pequeno, nunca SVG. */
const MAX_DATA_LENGTH = 700_000;
const IMAGE_DATA = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export const isImageData = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= MAX_DATA_LENGTH && IMAGE_DATA.test(value);
