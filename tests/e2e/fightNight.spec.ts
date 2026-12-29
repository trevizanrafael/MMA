import { expect, test } from '@playwright/test';
import { goToFight, startCareer } from './helpers';

test('a luta passa sozinha do anúncio ao veredito', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.clock.install();
  await page.getByRole('button', { name: 'Simular luta' }).click();
  const night = page.getByRole('dialog');
  await expect(night.getByText('Hoje à noite')).toBeVisible();
  // Só o relógio do teste anda, em passos menores que qualquer cena.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 200));
  const firstRound = night.getByText('Round 1', { exact: true });
  for (let step = 0; step < 60 && !(await firstRound.isVisible()); step++) await page.clock.runFor(300);
  await expect(firstRound).toBeVisible();
  for (let step = 0; step < 120 && (await night.getByRole('heading').count()) === 0; step++) await page.clock.runFor(1000);
  await expect(night.getByRole('heading')).toContainText(/Vitória|Derrota/);
  await expect(night.getByText(/Nocaute|Finalização|Decisão/)).toBeVisible();
  await night.getByRole('button', { name: 'Continuar' }).click();
  await expect(night).toHaveCount(0);
});

test('fechar no meio da luta não perde o resultado', async ({ page }) => {
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Simular luta' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.reload();
  await expect(page.getByText(/(Vitória|Derrota) contra/)).toBeVisible();
});

test('sem animações, a luta abre no veredito e o tempo não passa na tela', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startCareer(page, 'Charles Oliveira');
  await goToFight(page);
  await page.getByRole('button', { name: 'Simular luta' }).click();
  await expect(page.getByRole('dialog').getByRole('heading')).toContainText(/Vitória|Derrota/);
});
