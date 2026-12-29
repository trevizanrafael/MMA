import { expect, test } from '@playwright/test';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  celular: { width: 390, height: 844 },
  'celular deitado': { width: 844, height: 390 },
};
const SCREENS = [
  '',
  '#/carreira',
  '#/carreira/agenda',
  '#/carreira/ranking',
  '#/carreira/organizacoes',
  '#/carreira/atleta',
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

test('a carreira se apresenta como demonstração', async ({ page }) => {
  await page.goto('#/carreira');
  await expect(page.getByText('Demonstração', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Simular luta/ })).toBeDisabled();
});
