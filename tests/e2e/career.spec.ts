import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { goToFight, playFight, skipFight, startCareer } from './helpers';

const historyItems = (page: Page) => page.getByRole('tabpanel').getByRole('listitem');

test('carreira: avança, luta e reabre idêntica', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await expect(page.getByText('Simulação', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '37-12-0 (1 NC)' }).first()).toBeVisible();
  const startDate = await page.locator('h1').innerText();
  await page.getByRole('button', { name: 'Avançar 1 dia' }).click();
  await expect(page.locator('h1')).not.toHaveText(startDate);
  await playFight(page, 'Vitória');
  await expect(page.getByRole('cell', { name: '38-12-0 (1 NC)' }).first()).toBeVisible();
  await page.getByRole('tab', { name: 'Minhas lutas' }).click();
  await expect(historyItems(page)).toHaveCount(1);
  const before = await page.locator('main').innerText();
  await page.reload();
  await expect(historyItems(page)).toHaveCount(1);
  expect(await page.locator('main').innerText()).toBe(before);
});

test('carreira: cliques repetidos contam uma luta só', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Simular luta' }).evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
    button.click();
  });
  await skipFight(page);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('tab', { name: 'Minhas lutas' }).click();
  await expect(historyItems(page)).toHaveCount(1);
});

test('semana da luta mostra o card inteiro, separado em principal e preliminar', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await expect(page.getByRole('heading', { name: /Semana da luta/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ir para a semana da luta' }).click();
  const event = page.getByRole('region', { name: /Semana da luta: UFC/ });
  await expect(event.getByRole('heading', { name: 'Card principal' })).toBeVisible();
  await expect(event.getByRole('heading', { name: 'Card preliminar' })).toBeVisible();
  await expect(event.getByText('Luta principal', { exact: true })).toHaveCount(1);
  await expect(event.getByText('Coprincipal', { exact: true })).toHaveCount(1);
  await expect(event.getByText('Charles Oliveira')).toHaveCount(1);
  expect(await event.getByRole('listitem').count()).toBeGreaterThanOrEqual(12);
});

test('o mundo anda sozinho: eventos têm resultado e o ranking sai na segunda', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await page.getByRole('button', { name: 'Próximo evento' }).click();
  await expect(page.getByRole('heading', { name: /Último evento: ONE Fight Night 51|Último evento: PFL/ })).toBeVisible();
  await playFight(page, 'Vitória');
  await page.getByRole('tab', { name: 'Eventos' }).click();
  await expect(page.getByText('Tem evento toda semana, sempre no sábado.')).toBeVisible();
  const results = page.getByRole('region', { name: 'Resultados' });
  await expect(results.getByRole('link', { name: /12 lutas|13 lutas/ }).first()).toBeVisible();
  await expect(results.getByText('Você lutou')).toHaveCount(1);
  await page.getByRole('button', { name: 'PFL' }).click();
  await expect(page.getByText('Tem evento toda semana, sempre na quinta.')).toBeVisible();
  await expect(results.getByRole('link', { name: /PFL/ }).first()).toBeVisible();
  await page.getByRole('tab', { name: 'Ranking' }).click();
  await expect(page.getByText(/Ranking de .* Sai um novo toda segunda/)).toBeVisible();
  await page.getByRole('button', { name: 'Meio-médio', exact: true }).click();
  await expect(page.getByRole('cell', { name: 'Gabriel Bonfim' })).toBeVisible();
});

test('duas abas: a desatualizada não sobrescreve a outra', async ({ page, context }) => {
  await startCareer(page, 'Charles Oliveira');
  const other = await context.newPage();
  await other.goto('#/carreira/1');
  await playFight(other, 'Derrota');
  await page.getByRole('button', { name: 'Ir para a semana da luta' }).click();
  await expect(page.getByRole('alert')).toContainText('outra aba');
  await page.getByRole('button', { name: 'Recarregar' }).click();
  await expect(page.getByText(/Derrota contra/)).toBeVisible();
});

test('exporta, importa em outro espaço e exclui', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await playFight(page, 'Empate');
  await page.getByRole('link', { name: 'Voltar' }).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar' }).click();
  const file = readFileSync(await (await downloading).path());
  const upload = (buffer: Buffer) =>
    page.locator('input[type=file]').first().setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer });

  await upload(Buffer.from('{"schemaVersion":1}'));
  await expect(page.getByRole('alert')).toContainText('danificado');
  await expect(page.getByRole('link', { name: 'Continuar' })).toHaveCount(1);
  await upload(file);
  await expect(page.getByRole('link', { name: 'Continuar' })).toHaveCount(2);
  await expect(page.getByText('37-12-1 (1 NC)')).toHaveCount(2);

  await page.getByRole('button', { name: 'Excluir' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await expect(page.getByRole('link', { name: 'Continuar' })).toHaveCount(1);
});

test('save danificado é avisado sem ser apagado nem afetar os outros', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const request = indexedDB.open('mma:careers');
        request.onsuccess = () => {
          const transaction = request.result.transaction('slots', 'readwrite');
          transaction.objectStore('slots').put({ schemaVersion: 1, athleteId: 'x' }, 2);
          transaction.oncomplete = () => {
            request.result.close();
            resolve();
          };
        };
      }),
  );
  await page.goto('#/carreira/2');
  await expect(page.getByRole('alert')).toContainText('danificado');
  await page.goto('#/carreira');
  await expect(page.getByRole('link', { name: 'Continuar' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Nova carreira' })).toHaveCount(1);
});

test('sem catálogo: carreira salva abre, e a nova pode tentar de novo', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await page.route('**/data/catalog.json', (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('button', { name: 'Ir para a semana da luta' })).toBeVisible();
  await page.goto('#/carreira/2/nova/real');
  await expect(page.getByRole('alert')).toContainText('Não deu para carregar');
  await page.unroute('**/data/catalog.json');
  await page.getByRole('button', { name: 'Tentar de novo' }).click();
  await expect(page.getByRole('button', { name: /Charles Oliveira/ })).toBeVisible();
});
