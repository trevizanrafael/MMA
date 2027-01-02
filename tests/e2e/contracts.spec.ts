import { expect, test } from '@playwright/test';
import { chooseResult, goToFight, playFight, skipFight, startCareer } from './helpers';

test('o final escolhido é o final contado', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Escolher resultado' }).click();
  const picker = page.getByRole('dialog');
  await picker.getByRole('button', { name: 'Finalização', exact: true }).click();
  await picker.getByRole('button', { name: 'Triângulo', exact: true }).click();
  await picker.getByRole('button', { name: '2', exact: true }).click();
  await picker.getByLabel('Tempo').fill('65');
  await expect(picker).toContainText('Oliveira vence por finalização (triângulo), aos 1:05 do round 2');
  await picker.getByRole('button', { name: 'Fechar resultado' }).click();
  await skipFight(page);
  await expect(page.getByRole('dialog')).toContainText('Finalização (triângulo), 1:05 do round 2');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('tab', { name: 'Minhas lutas' }).click();
  await expect(page.getByRole('main')).toContainText('Finalização (triângulo), 1:05 do round 2');
});

test('luta sem resultado não conta como vitória nem derrota', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await chooseResult(page, 'Sem resultado');
  await skipFight(page);
  await expect(page.getByRole('dialog')).toContainText('Sem resultado');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('tab', { name: 'Minhas lutas' }).click();
  await expect(page.getByRole('main')).toContainText('0V 0D 0E 1 NC');
});

test('contrato acaba, propostas chegam e a troca de liga fica na trajetória', async ({ page }) => {
  await startCareer(page, 'Marcin Held');
  await page.getByRole('tab', { name: 'Ligas' }).click();
  await expect(page.getByRole('main')).toContainText('Faltam 4 lutas');
  await page.getByRole('tab', { name: 'Visão geral' }).click();
  for (let fight = 0; fight < 4; fight += 1) await playFight(page, 'Vitória');

  await expect(page.getByRole('heading', { name: 'Seu próximo passo' })).toBeVisible();
  await page.reload();
  const offers = page.getByRole('main').getByRole('listitem');
  await offers.filter({ hasText: 'Renovação' }).getByRole('button', { name: 'Recusar' }).click();
  await expect(offers.filter({ hasText: 'Renovação' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Assinar com UFC' }).click();
  await expect(page.getByRole('button', { name: 'Ir para a semana da luta' })).toBeVisible();

  await page.getByRole('tab', { name: 'Ligas' }).click();
  const main = page.getByRole('main');
  await expect(main).toContainText('Contrato atual: UFC');
  await expect(main.getByRole('listitem').filter({ hasText: 'até hoje' })).toContainText('UFC');
  await expect(main).toContainText('4 vitórias valendo cinturão');
  await expect(main).toContainText('Propostas recusadas');
});
