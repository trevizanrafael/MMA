import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { goToFight, playFight, skipFight } from './helpers';

const next = (page: Page) => page.getByRole('button', { name: 'Continuar' }).click();

async function fillCreator(page: Page) {
  await page.goto('#/carreira/1/nova');
  await page.getByRole('link', { name: /Criar meu lutador/ }).click();
  await next(page);
  await expect(page.getByRole('alert')).toHaveText('Falta o nome.');
  await page.getByLabel('Nome', { exact: true }).fill('Tonho');
  await page.getByLabel('Sobrenome').fill('Teste');
  await page.getByLabel('Apelido de luta (opcional)').fill('Relâmpago');
}

/** Imagem gerada na hora, para não guardar foto de ninguém no projeto. */
async function drawImage(page: Page, width: number, height: number) {
  const data = await page.evaluate(
    ([w, h]) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const context = canvas.getContext('2d');
      if (context) {
        context.fillStyle = '#2d8';
        context.fillRect(0, 0, w ?? 0, h ?? 0);
      }
      return canvas.toDataURL('image/png').split(',')[1] ?? '';
    },
    [width, height],
  );
  return { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') };
}

async function pickOrigin(page: Page) {
  const region = page.getByLabel('Estado ou província').first();
  await region.fill('sao paulo');
  await page.getByRole('button', { name: 'São Paulo' }).click();
  await page.getByLabel('Cidade').first().fill('guaruja');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Seu cartão')).toContainText('Guarujá, São Paulo, Brasil');
}

async function backyardNight(page: Page, outcome: 'Vitória' | 'Derrota' | 'Empate') {
  await page.getByRole('button', { name: 'Escolher resultado' }).click();
  await page.getByRole('button', { name: outcome, exact: true }).click();
  await skipFight(page);
  await expect(page.getByRole('dialog')).toContainText(outcome);
  await next(page);
}

test('cria o atleta, perde no quintal, vence, assina e estreia na liga', async ({ page }) => {
  await fillCreator(page);
  const photo = page.getByLabel('Foto (opcional)').locator('input[type=file]');
  await photo.setInputFiles({ name: 'x.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') });
  await expect(page.getByRole('alert')).toContainText('não serve');
  await photo.setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('lixo') });
  await expect(page.getByRole('alert')).toContainText('Não deu para abrir');
  await photo.setInputFiles(await drawImage(page, 900, 1600));
  await page.getByLabel('Zoom').fill('2');
  await expect(page.getByLabel('Seu cartão').locator('img')).toHaveAttribute('src', /^data:image\/webp/);
  await next(page);
  await pickOrigin(page);
  await next(page);
  await page.getByRole('button', { name: 'Peso-pena', exact: true }).click();
  await page.getByRole('button', { name: 'Mais um ano' }).click();
  await page.getByRole('button', { name: 'Canhoto' }).click();
  await page.getByRole('button', { name: 'Jiu-jitsu' }).click();
  await next(page);
  await page.getByLabel('Nome da academia (opcional)').fill('Academia Teste');
  await page.getByLabel('Logo da academia (opcional)').locator('input[type=file]').setInputFiles(await drawImage(page, 300, 200));
  await expect(page.getByLabel('Seu cartão')).toContainText('Peso-pena, 22 anos, canhoto');
  await page.getByRole('button', { name: 'Começar no quintal' }).click();

  await expect(page.getByText('Primeira noite')).toBeVisible();
  await backyardNight(page, 'Derrota');
  await page.reload();
  await expect(page.getByText('Segunda noite')).toBeVisible();
  await backyardNight(page, 'Vitória');
  await page.getByRole('button', { name: 'Assinar com a liga' }).click();

  await playFight(page, 'Vitória');
  await page.getByRole('tab', { name: 'Atleta' }).click();
  const main = page.getByRole('main');
  await expect(main).toContainText('Guarujá, São Paulo');
  await expect(main).toContainText('1V 1D 0E');
  await expect(main).toContainText('1-0-0');
  await expect(main.getByRole('img', { name: 'Logo da Academia Teste' })).toBeVisible();
  await expect(main).not.toContainText('Histórico real');

  await page.getByRole('link', { name: 'Voltar' }).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar' }).click();
  const buffer = readFileSync(await (await downloading).path());
  await page.locator('input[type=file]').first().setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer });
  await expect(page.getByRole('heading', { name: 'Tonho Teste' })).toHaveCount(2);
});

test('com internet lenta, Enter espera a lista em vez de gravar o nome pela metade', async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/data/places/BR.json', async (route) => {
    await gate;
    await route.continue();
  });
  await fillCreator(page);
  await next(page);
  const region = page.getByLabel('Estado ou província').first();
  await region.fill('sao p');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Carregando a lista.')).toBeVisible();
  await expect(region).toHaveValue('sao p');
  release();
  await expect(page.getByRole('button', { name: 'São Paulo' })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Seu cartão')).toContainText('São Paulo, Brasil');
});

test('sem lista de cidades, dá para digitar o lugar', async ({ page }) => {
  await page.route('**/data/places/**', (route) => route.abort());
  await fillCreator(page);
  await next(page);
  await expect(page.getByRole('alert')).toContainText('Dá para digitar');
  await page.getByLabel('Estado ou província').first().fill('Meu Estado');
  await page.keyboard.press('Enter');
  await page.getByLabel('Cidade').first().fill('Minha Cidade');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Seu cartão')).toContainText('Minha Cidade, Meu Estado, Brasil');
});

for (const [name, viewport] of Object.entries({ celular: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } })) {
  test(`criação e quintal cabem na tela: ${name}`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    await page.setViewportSize(viewport);
    await page.addInitScript(() => localStorage.setItem('mma:preferences', JSON.stringify({ textSize: 'large' })));
    const fits = async () => {
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('main :is(p, h2, dd, li, button:not([role=tab]), input, table)')]
          .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
          .map((element) => element.textContent),
      );
      expect(cut).toEqual([]);
    };
    await fillCreator(page);
    await fits();
    await next(page);
    await pickOrigin(page);
    await fits();
    await next(page);
    await fits();
    await next(page);
    await fits();
    await page.getByRole('button', { name: 'Começar no quintal' }).click();
    await expect(page.getByText('Primeira noite')).toBeVisible();
    await fits();
    await backyardNight(page, 'Vitória');
    await fits();
    await page.getByRole('button', { name: 'Assinar com a liga' }).click();
    await goToFight(page);
    await fits();
    expect(problems).toEqual([]);
  });
}
