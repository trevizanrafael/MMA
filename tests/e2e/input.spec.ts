import { expect, test, type Page } from '@playwright/test';
import { startCareer } from './helpers';

const PAD = { south: 0, east: 1, l1: 4, r1: 5, up: 12, down: 13, left: 14, right: 15 };

async function connectPad(page: Page) {
  await page.addInitScript(() => {
    const pad = {
      id: 'Controle de teste',
      connected: true,
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    };
    Object.assign(window, { testPad: pad });
    navigator.getGamepads = () => [pad as unknown as Gamepad];
  });
}

async function press(page: Page, button: keyof typeof PAD) {
  await page.evaluate(async (index) => {
    const { testPad } = window as unknown as { testPad: { buttons: { pressed: boolean }[] } };
    const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const target = testPad.buttons[index];
    if (!target) throw new Error('botão inexistente');
    await frames();
    target.pressed = true;
    await frames();
    target.pressed = false;
    await frames();
  }, PAD[button]);
}

test('teclado: cria a carreira, luta e troca de aba', async ({ page }) => {
  await page.goto('');
  // O tipo de entrada só é marcado depois que os atalhos já estão ativos.
  await expect(page.locator('html')).toHaveAttribute('data-input', 'pointer');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: /Modo Carreira/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: 'Nova carreira' }).first().focus();
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: /Lutador real/ }).focus();
  await page.keyboard.press('Enter');
  const search = page.getByRole('searchbox');
  await search.focus();
  await page.keyboard.type('wasd');
  await expect(search).toHaveValue('wasd');
  await search.fill('do bronx');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: /Charles Oliveira/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  const overview = page.getByRole('tab', { name: 'Visão geral' });
  await expect(overview).toBeVisible();
  await expect(page.getByTestId('prompts')).toContainText('Enter');
  await page.keyboard.press('ArrowDown');
  await expect(overview).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: 'Ir para a semana da luta' })).toBeFocused();
  await page.keyboard.press('e');
  await expect(page).toHaveURL(/eventos$/);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/carreira$/);
});

test('teclado: Escape fecha só a confirmação e devolve o foco', async ({ page }) => {
  await page.goto('#/configuracoes');
  const reset = page.getByRole('button', { name: 'Restaurar padrões' });
  await reset.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Restaurar padrões' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/configuracoes/);
  await expect(reset).toBeFocused();
});

test('controle: joga uma luta inteira', async ({ page }) => {
  await connectPad(page);
  await startCareer(page, 'Charles Oliveira');
  await press(page, 'down');
  await expect(page.getByRole('tab', { name: 'Visão geral' })).toBeFocused();
  await expect(page.getByTestId('prompts')).toContainText('D-pad');
  await press(page, 'down');
  await press(page, 'south');
  await expect(page.getByRole('button', { name: 'Ir para a luta' })).toBeFocused();
  await press(page, 'south');
  const simulate = page.getByRole('button', { name: 'Simular luta' });
  await expect(simulate).toBeVisible();
  if (!(await simulate.evaluate((el) => el === document.activeElement))) {
    await press(page, 'down');
    await press(page, 'down');
  }
  await expect(page.getByRole('button', { name: 'Lutar', exact: true })).toBeFocused();
  await press(page, 'down');
  await expect(simulate).toBeFocused();
  await press(page, 'south');
  await expect(page.getByRole('button', { name: 'Pular' })).toBeFocused();
  await press(page, 'south');
  await expect(page.getByRole('dialog')).toContainText(/Vitória|Derrota/);
  await press(page, 'south');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await press(page, 'r1');
  await expect(page).toHaveURL(/eventos$/);
  await press(page, 'l1');
  await press(page, 'east');
  await expect(page).toHaveURL(/#\/carreira$/);
});

test('controle: opera a confirmação e aparece nas configurações', async ({ page }) => {
  await connectPad(page);
  await page.goto('#/configuracoes');
  await expect(page.getByText('Conectado: Controle de teste')).toBeVisible();
  await page.getByRole('button', { name: 'Restaurar padrões' }).focus();
  await press(page, 'south');
  await expect(page.getByRole('dialog')).toBeVisible();
  await press(page, 'east');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/configuracoes/);
});

test.describe('toque', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('cria a carreira, troca de aba e volta', async ({ page }) => {
    await page.goto('');
    await page.getByRole('link', { name: /Modo Carreira/ }).tap();
    await page.getByRole('link', { name: 'Nova carreira' }).first().tap();
    await page.getByRole('link', { name: /Lutador real/ }).tap();
    await page.getByRole('button', { name: 'PFL' }).tap();
    await page.getByRole('button', { name: /Usman Nurmagomedov/ }).tap();
    await page.getByRole('button', { name: 'Começar carreira' }).tap();
    await page.getByRole('tab', { name: 'Atleta' }).tap();
    await expect(page.getByRole('heading', { name: 'Usman Nurmagomedov' })).toBeVisible();
    await page.getByRole('link', { name: 'Voltar' }).tap();
    await expect(page.getByRole('link', { name: 'Continuar' })).toBeVisible();
    await expect(page.getByTestId('prompts')).toHaveCount(0);
  });
});

test('configurações: sobrevivem ao recarregar e voltam ao padrão', async ({ page }) => {
  await page.goto('#/configuracoes');
  await page.getByRole('button', { name: 'Grande' }).click();
  await page.getByRole('button', { name: 'Desligadas' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Grande' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await page.getByRole('button', { name: 'Restaurar padrões' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Restaurar padrões' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-text', 'normal');
});
