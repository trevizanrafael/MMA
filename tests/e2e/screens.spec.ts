import { expect, test } from '@playwright/test';
import { goToFight, skipFight, startCareer } from './helpers';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  celular: { width: 390, height: 844 },
  'celular deitado': { width: 844, height: 390 },
};
const SCREENS = [
  '',
  '#/carreira',
  '#/carreira/2/nova',
  '#/carreira/2/nova/real',
  '#/carreira/2/nova/criar',
  '#/carreira/3',
  '#/carreira/1',
  '#/carreira/1/eventos',
  '#/carreira/1/lutas',
  '#/carreira/1/ranking',
  '#/carreira/1/atleta',
  '#/carreira/1/lutador/ufc-charles-oliveira',
  '#/configuracoes',
  '#/creditos',
  '#/guia',
  '#/nao-existe',
];

for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  for (const textSize of ['normal', 'large']) {
    test(`telas cabem sem rolagem lateral nem erros: ${name}, texto ${textSize}`, async ({ page }) => {
      const problems: string[] = [];
      page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('response', (response) => response.status() >= 400 && problems.push(response.url()));
      await page.setViewportSize(viewport);
      await page.addInitScript(
        (size) => localStorage.setItem('mma:preferences', JSON.stringify({ textSize: size })),
        textSize,
      );
      await startCareer(page, 'Usman Nurmagomedov');
      await goToFight(page);
      await page.getByRole('button', { name: 'Simular luta' }).click();
      await skipFight(page);
      await expect(page.getByRole('dialog')).toContainText(/Vitória|Derrota/);
      const own = page.getByRole('link', { name: /(Vitória|Derrota) contra/ });
      await page.getByRole('button', { name: 'Continuar' }).click();
      await page.getByRole('tab', { name: 'Minhas lutas' }).click();
      const fight = (await own.getAttribute('href')) ?? '';
      await own.click();
      const event = (await page.getByRole('link', { name: /^PFL/ }).getAttribute('href')) ?? '';
      for (const path of [...SCREENS, fight, event]) {
        await page.goto(path);
        await page.reload();
        await expect(page.locator('h1')).toBeVisible();
        const overflow = await page.evaluate(() => {
          const root = document.documentElement;
          // Negativo é só o espaço reservado para a barra de rolagem.
          return Math.max(0, root.scrollWidth - root.clientWidth);
        });
        expect(overflow, `rolagem lateral em "${path}"`).toBe(0);
        // A tela esconde o que passa da borda: confere também se algum texto ficou cortado.
        if (path.includes('lutador')) await expect(page.getByRole('table')).toBeVisible();
        const cut = await page.evaluate(() =>
          [...document.querySelectorAll('main :is(table, p, h2, h3, dd, li)')]
            .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
            .map((element) => element.textContent?.slice(0, 40)),
        );
        expect(cut, `conteúdo cortado em "${path}"`).toEqual([]);
      }
      expect(problems).toEqual([]);
    });
  }
}
