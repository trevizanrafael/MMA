import { expect, test, type Page } from '@playwright/test';
import { goToFight, startCareer } from './helpers';

const WEBGL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const executablePath = process.env.PW_CHROMIUM;
// Sem placa de vídeo, uma tela pequena mantém a luta andando.
test.use({ viewport: { width: 640, height: 400 }, launchOptions: { args: WEBGL, ...(executablePath ? { executablePath } : {}) } });

async function enterArena(page: Page) {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Lutar', exact: true }).click();
  const begin = page.getByRole('button', { name: 'Começar a luta' });
  await begin.waitFor({ timeout: 45_000 });
  await page.getByRole('button', { name: '45 segundos' }).click();
  await begin.click();
}

test('a luta começa, responde ao teclado, pausa e sai sem gravar nada', async ({ page }) => {
  test.setTimeout(120_000);
  await enterArena(page);
  const clock = page.getByRole('timer');
  await expect(clock).not.toHaveText('5:00');
  const stamina = page.getByRole('meter', { name: 'Fôlego' }).first();
  await expect(stamina).toHaveAttribute('aria-valuenow', '100');
  for (const key of ['j', 'k', 'u']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(250);
  }
  await expect(stamina).not.toHaveAttribute('aria-valuenow', '100');

  await page.keyboard.press('Escape');
  const pause = page.getByRole('dialog', { name: 'Luta pausada' });
  await expect(pause).toBeVisible();
  const stopped = await clock.textContent();
  await page.waitForTimeout(600);
  await expect(clock).toHaveText(stopped ?? '');
  await pause.getByRole('button', { name: 'Voltar para a luta' }).click();
  await expect(clock).not.toHaveText(stopped ?? '');

  await page.keyboard.press('Escape');
  await pause.getByRole('button', { name: 'Sair da luta' }).click();
  await expect(page.getByRole('button', { name: 'Simular luta' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Lutar', exact: true })).toBeVisible();
});

test('sem WebGL, a tela explica e deixa voltar', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (target, self, args) => (String(args[0]).startsWith('webgl') ? null : Reflect.apply(target, self, args)),
    });
  });
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Lutar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('não abriu neste aparelho');
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('button', { name: 'Simular luta' })).toBeVisible();
});
