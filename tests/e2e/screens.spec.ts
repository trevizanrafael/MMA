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
  '#/carreira/3',
  '#/carreira/1',
  '#/carreira/1/eventos',
  '#/carreira/1/lutas',
  '#/carreira/1/ranking',
  '#/carreira/1/atleta',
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
      for (const path of SCREENS) {
        await page.goto(path);
        await page.reload();
        await expect(page.locator('h1')).toBeVisible();
        const overflow = await page.evaluate(() => {
          const root = document.documentElement;
          return root.scrollWidth - root.clientWidth;
        });
        expect(overflow, `rolagem lateral em "${path}"`).toBe(0);
      }
      expect(problems).toEqual([]);
    });
  }
}
