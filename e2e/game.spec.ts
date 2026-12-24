import { test, expect } from '@playwright/test';

test('home page renders the shop and progression shelf', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Pequeno rabisco/i })).toBeVisible();
  await expect(page.getByText('LOJINHA DE TINTA')).toBeVisible();
  await expect(page.getByText('CADERNO DE CONQUISTAS')).toBeVisible();
  await expect(page.getByRole('button', { name: /Papel reforçado/i })).toBeVisible();
  expect(errors).toEqual([]);
});

test('player can skip the intro, start, pause and resume a run', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await expect(page.getByText('TUDO COMEÇOU NUM CADERNO...')).toBeVisible();
  await page.getByRole('button', { name: /Pular abertura/i }).click();
  await expect(page.locator('.game-canvas')).toBeVisible();
  await expect(page.getByText('MISSÃO DA PÁGINA')).toBeVisible();
  await page.getByRole('button', { name: 'Pausar partida' }).click();
  await expect(page.getByText('Uma pausa no traço.')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await expect(page.getByText('Uma pausa no traço.')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('help, sound toggle and volume controls work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Como jogar' }).click();
  await expect(page.getByText('MANUAL DO PEQUENO RABISCO')).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Volume da música' })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Volume dos efeitos sonoros' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar instruções' }).click();
  await page.getByRole('button', { name: 'Desativar som' }).click();
  await expect(page.getByRole('button', { name: 'Ativar som' })).toBeVisible();
});

test('permanent upgrade purchase persists after reload and applies to a run', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('doodle-meta')) localStorage.setItem('doodle-meta', JSON.stringify({ ink: 50, lifetimeKills: 0, bestWave: 0, unlocked: [], completedRuns: 0, purchases: [] }));
  });
  await page.goto('/');
  await page.getByRole('button', { name: /Papel reforçado/i }).click();
  await expect(page.getByRole('button', { name: /ADQUIRIDO/i })).toBeVisible();
  await expect(page.getByText('✦ 30 disponíveis')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /ADQUIRIDO/i })).toBeVisible();
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: /Pular abertura/i }).click();
  await expect(page.getByText('115 / 115')).toBeVisible();
});

test('mobile layout fits the viewport and keeps the touch joystick visible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: /Pular abertura/i }).click();
  await expect(page.locator('.joystick')).toBeVisible();
  await expect(page.locator('.game-canvas')).toBeVisible();
  const layout = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    canvas: document.querySelector('.game-canvas')?.getBoundingClientRect().width ?? 0,
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.canvas).toBeGreaterThan(300);
  await page.setViewportSize({ width: 360, height: 740 });
  const narrow = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
  expect(narrow.document).toBeLessThanOrEqual(narrow.viewport);
});

test('game loop advances and renders effects without browser errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: /Pular abertura/i }).click();
  await expect(page.locator('.doodle-effects')).toHaveCount(1);
  await page.waitForTimeout(6500);
  await expect(page.locator('.time')).not.toHaveText('00:00');
  expect(errors).toEqual([]);
});

test('joystick responds to a pointer drag and recenters on release', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'JOGAR', exact: true }).click();
  await page.getByRole('button', { name: /Pular abertura/i }).click();
  const joystick = page.locator('.joystick');
  const rect = await joystick.boundingBox();
  if (!rect) throw new Error('Joystick has no visible bounds');
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 24, y, { steps: 3 });
  await expect(joystick.locator('i')).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 24, 0\)/);
  await page.mouse.up();
  await expect(joystick.locator('i')).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 0, 0\)/);
});
