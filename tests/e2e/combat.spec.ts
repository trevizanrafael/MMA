import { expect, test, type Page } from '@playwright/test';
import { goToFight, startCareer } from './helpers';

const WEBGL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const executablePath = process.env.PW_CHROMIUM;
// Sem placa de vídeo, uma tela pequena mantém a luta andando.
test.use({ viewport: { width: 640, height: 400 }, launchOptions: { args: WEBGL, ...(executablePath ? { executablePath } : {}) } });

/** Cria um atleta e para na primeira noite do quintal. */
async function enterBackyard(page: Page) {
  const next = page.getByRole('button', { name: 'Continuar' });
  await page.goto('#/carreira/1/nova/criar');
  await page.getByLabel('Nome', { exact: true }).fill('Tonho');
  await page.getByLabel('Sobrenome').fill('Teste');
  await next.click();
  await page.getByLabel('Estado ou província').first().fill('sao paulo');
  await page.getByRole('button', { name: 'São Paulo' }).click();
  await page.getByLabel('Cidade').first().fill('guaruja');
  await page.keyboard.press('Enter');
  await next.click();
  await next.click();
  await page.getByRole('button', { name: 'Começar no quintal' }).click();
}

async function enterArena(page: Page, isSkipping = true) {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Lutar', exact: true }).click();
  const begin = page.getByRole('button', { name: 'Começar a luta' });
  await begin.waitFor({ timeout: 45_000 });
  await page.getByRole('button', { name: '45 segundos' }).click();
  await begin.click();
  // As entradas vêm antes do gongo.
  const entrance = page.getByRole('button', { name: 'Pular' });
  await expect(page.getByRole('timer')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toContainText('OVR');
  if (!isSkipping) return;
  await entrance.click();
  await expect(page.getByRole('timer')).toBeVisible();
}

test('a luta começa, responde ao teclado, pausa e sai sem gravar nada', async ({ page }) => {
  test.setTimeout(120_000);
  await enterArena(page);
  const clock = page.getByRole('timer');
  await expect(clock).not.toHaveText('5:00');
  const stamina = page.getByRole('meter', { name: 'Fôlego' }).first();
  await expect(stamina).toHaveAttribute('aria-valuenow', '100');
  for (const key of ['j', 'Shift+U', 'Shift+Q']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(250);
  }
  await expect(stamina).not.toHaveAttribute('aria-valuenow', '100');

  await page.keyboard.press('Escape');
  const pause = page.getByRole('dialog', { name: 'Luta pausada' });
  await expect(pause).toBeVisible();
  await expect(pause.getByRole('button', { name: 'Voltar para a luta' })).toBeFocused();
  await pause.getByRole('button', { name: 'Clinch' }).click();
  await expect(pause.getByText('Prensar na grade')).toBeVisible();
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

test('o atleta criado entra e luta no quintal', async ({ page }) => {
  test.setTimeout(120_000);
  await enterBackyard(page);
  await page.getByRole('button', { name: 'Lutar', exact: true }).click();
  await page.getByRole('button', { name: 'Começar a luta' }).click({ timeout: 45_000 });
  await page.getByRole('button', { name: 'Pular' }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  await expect(page.getByRole('meter', { name: 'Fôlego' })).toHaveCount(2);
});

test('a entrada termina sozinha no gongo', async ({ page }) => {
  test.setTimeout(150_000);
  await enterArena(page, false);
  await expect(page.getByRole('dialog')).toContainText('Oliveira', { timeout: 60_000 });
  await expect(page.getByRole('timer')).toBeVisible({ timeout: 80_000 });
  await expect(page.getByRole('button', { name: 'Pular' })).toHaveCount(0);
});

test('nocaute: replay, resultado e veredito gravados na carreira', async ({ page }) => {
  test.setTimeout(150_000);
  // A gravação do replay clona a luta a cada quadro: aqui ela também deixa o rival por um fio.
  await page.addInitScript(() => {
    const clone = window.structuredClone;
    window.structuredClone = (value, options) => {
      const fight = value as { blue?: { health?: { head: number }; isBlocking: boolean }; clock?: number };
      if (fight.blue?.health && fight.clock !== undefined) fight.blue.health.head = Math.min(fight.blue.health.head, 1);
      return clone(value, options);
    };
  });
  await enterArena(page);
  const skip = page.getByRole('button', { name: 'Pular' });
  await expect(async () => {
    await page.keyboard.down('d');
    await page.keyboard.press('j');
    await page.keyboard.press('k');
    await expect(skip).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 90_000, intervals: [100] });
  await page.keyboard.up('d');
  await skip.click();
  await expect(page.getByText('Nocaute', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Ver resultado' }).click();
  const verdict = page.getByRole('dialog');
  await expect(verdict).toContainText('Vitória');
  await expect(verdict).toContainText(/Nocaute.*do round 1/);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.reload();
  await page.getByRole('tab', { name: 'Minhas lutas' }).click();
  await expect(page.getByRole('main')).toContainText('Lutada por você');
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
