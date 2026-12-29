import { expect, test } from '@playwright/test';
import { playFight, startCareer } from './helpers';

const TABS = ['Visão geral', 'Eventos', 'Minhas lutas', 'Ranking', 'Atleta'];

test('todas as abas têm o mesmo tamanho e a mesma posição', async ({ page }) => {
  await page.setViewportSize({ width: 1900, height: 940 });
  await startCareer(page, 'Charles Oliveira');
  const boxes = [];
  for (const name of TABS) {
    await page.getByRole('tab', { name }).click();
    const box = await page.getByRole('tabpanel').boundingBox();
    boxes.push([box?.x, box?.y, box?.width]);
  }
  for (const box of boxes) expect(box).toEqual(boxes[0]);
});

test('ranking abre o perfil, com histórico real, e voltar devolve a lista no mesmo ponto', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await page.getByRole('tab', { name: 'Ranking' }).click();
  await page.getByRole('button', { name: 'Peso-pena', exact: true }).click();
  const link = page.getByRole('table').getByRole('link').nth(12);
  const name = (await link.innerText()).trim();
  await link.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => window.scrollY);
  await link.click();
  await expect(page.getByRole('heading', { level: 2 }).first()).toContainText(name.split(' ').at(-1) ?? '');
  await expect(page.getByRole('region', { name: 'Próxima luta' })).toBeVisible();

  await page.getByRole('link', { name: 'Voltar' }).click();
  await expect(page.getByRole('button', { name: 'Peso-pena', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(link).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
});

test('o histórico real leva de um lutador a outro', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await page.getByRole('tab', { name: 'Atleta' }).click();
  const history = page.getByRole('region', { name: 'Histórico real' });
  await expect(history.getByRole('row').nth(5)).toBeVisible();
  await history.getByRole('link').first().click();
  await expect(page).toHaveURL(/lutador/);
  await expect(page.getByRole('heading', { name: 'Charles Oliveira' })).toHaveCount(0);
});

test('evento passado abre o card, a luta e a narração', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await playFight(page, 'Vitória');
  await page.getByRole('tab', { name: 'Eventos' }).click();
  await page.getByRole('list', { name: 'Resultados' }).getByRole('link').first().click();
  await expect(page.getByText('Evento encerrado.')).toBeVisible();
  await page.getByRole('link', { name: /^Ver luta/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Round 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Assistir à luta' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Pular' }).click();
  await expect(page.getByRole('dialog').getByRole('heading')).toContainText(/venceu/);
  await page.getByRole('button', { name: 'Continuar' }).click();

  await page.getByRole('tab', { name: 'Minhas lutas' }).click();
  await page.getByRole('link', { name: /Vitória contra/ }).click();
  await expect(page.getByRole('heading', { name: 'Vitória de Charles Oliveira' })).toBeVisible();
});

test('endereço de lutador, evento ou luta que não existe é avisado', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  for (const [path, title] of [
    ['lutador/x', 'Lutador não encontrado'],
    ['evento/x', 'Evento não encontrado'],
    ['luta/2020-01-01/x', 'Luta não encontrada'],
  ]) {
    await page.goto(`#/carreira/1/${path}`);
    await expect(page.getByText(title ?? '')).toBeVisible();
  }
});
