import { parse } from 'node-html-parser';

export interface FileInfo {
  author: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
  imageUrl: string;
}

/** Licenças que permitem adaptar e republicar. Qualquer outra (NC, ND, desconhecida) é recusada. */
const ALLOWED = /^(CC BY(-SA)? \d|CC0|CC-Zero|Public domain|Attribution$|KOGL Type 1)/i;

export const filePageUrl = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;

/** Lê autor, licença e endereço da imagem na página pública do arquivo; null se a licença não servir. */
export function readFilePage(html: string, file: string): FileInfo | null {
  const page = parse(html);
  const text = (selector: string) => page.querySelector(selector)?.textContent.replace(/\s+/g, ' ').trim() ?? '';
  const authorLabel = page.querySelector('#fileinfotpl_aut');
  const author = authorLabel?.nextElementSibling?.textContent.replace(/\s+/g, ' ').trim() || text('.licensetpl_attr');
  const licenses = page.querySelectorAll('.licensetpl').map((node) => ({
    name: node.querySelector('.licensetpl_short')?.textContent.trim() ?? '',
    url: node.querySelector('.licensetpl_link')?.textContent.trim() ?? null,
  }));
  const license = licenses.find(({ name }) => ALLOWED.test(name));
  const image = page.querySelector('#file img')?.getAttribute('src');
  if (!license || !author || !image) return null;
  return {
    author: author.slice(0, 160),
    license: license.name,
    licenseUrl: license.url ? license.url.replace(/^\/\//, 'https://') : null,
    sourceUrl: filePageUrl(file),
    imageUrl: image.replace(/^\/\//, 'https://'),
  };
}
