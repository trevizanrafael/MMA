/** Transforma a ilustração montada na página em imagem, para virar textura. */
export async function imageOfSvg(holder: HTMLElement): Promise<HTMLImageElement> {
  const svg = holder.querySelector('svg')?.cloneNode(true) as SVGElement;
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', '1440');
  svg.setAttribute('height', '600');
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.outerHTML)}`;
  await image.decode();
  return image;
}
