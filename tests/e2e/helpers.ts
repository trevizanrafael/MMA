import { expect, type Page } from '@playwright/test';

export async function startCareer(page: Page, name: string, slot = 1) {
  await page.goto(`#/carreira/${slot}/nova/real`);
  await page.getByRole('searchbox').fill(name);
  await page.getByRole('button', { name: new RegExp(name) }).first().click();
  await page.getByRole('button', { name: 'Começar carreira' }).click();
  await expect(page.getByRole('tab', { name: 'Visão geral' })).toBeVisible();
}

export async function goToFight(page: Page) {
  await page.getByRole('button', { name: 'Ir para a semana da luta' }).click();
  await page.getByRole('button', { name: 'Ir para a luta' }).click();
}

/** Pula a transmissão e vai direto ao veredito. */
export async function skipFight(page: Page) {
  await page.getByRole('dialog').getByRole('button', { name: 'Pular' }).click();
}

/** Abre o seletor e fecha o resultado com o final sugerido. */
export async function chooseResult(page: Page, outcome: string) {
  await page.getByRole('button', { name: 'Escolher resultado' }).click();
  await page.getByRole('dialog').getByRole('button', { name: outcome, exact: true }).click();
  await page.getByRole('button', { name: 'Fechar resultado' }).click();
}

/** Avança até a luta marcada e escolhe o resultado. */
export async function playFight(page: Page, outcome: 'Vitória' | 'Derrota' | 'Empate') {
  await goToFight(page);
  await chooseResult(page, outcome);
  await skipFight(page);
  await expect(page.getByRole('dialog')).toContainText(outcome);
  await page.getByRole('button', { name: 'Continuar' }).click();
}
