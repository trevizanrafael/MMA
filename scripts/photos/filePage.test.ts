import { describe, expect, it } from 'vitest';
import { readFilePage } from './filePage.ts';

const page = (license: string) => `
  <div class="fullImageLink" id="file"><a href="//upload.exemplo/a.jpg"><img src="//thumb.exemplo/960px-a.jpg"></a></div>
  <table><tr><td id="fileinfotpl_aut">Author</td><td>Fulana <a>de Tal</a></td></tr></table>
  <table class="licensetpl"><tr><td>
    <span class="licensetpl_short">${license}</span><span class="licensetpl_link">https://exemplo/licenca</span>
  </td></tr></table>`;

describe('readFilePage', () => {
  it('lê autor, licença e miniatura', () => {
    expect(readFilePage(page('CC BY-SA 4.0'), 'Foto de teste.jpg')).toEqual({
      author: 'Fulana de Tal',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://exemplo/licenca',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Foto_de_teste.jpg',
      imageUrl: 'https://thumb.exemplo/960px-a.jpg',
    });
  });

  it('recusa licença que não permite adaptar ou que é desconhecida', () => {
    for (const license of ['CC BY-NC 4.0', 'CC BY-ND 2.0', 'Todos os direitos reservados', '']) {
      expect(readFilePage(page(license), 'a.jpg')).toBeNull();
    }
  });
});
