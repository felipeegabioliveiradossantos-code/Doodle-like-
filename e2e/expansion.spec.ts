import { test, expect } from '@playwright/test';

test('expansion hub upgrades, persists, and opens training tools', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('doodle-expansion-v1')) localStorage.setItem('doodle-expansion-v1', JSON.stringify({ coins: 240 }));
  });
  await page.goto('/');
  await expect(page.getByText('CADERNO DE AVENTURA',{exact:true})).toBeVisible();
  await expect(page.getByText('✦ 240')).toBeVisible();
  await page.getByRole('button', { name: /Habilidades/ }).click();
  await expect(page.getByRole('heading', { name: 'Raio em cadeia' })).toBeVisible();
  await page.getByRole('button', { name: /MELHORAR/ }).first().click();
  await expect(page.getByText('NÍVEL 1/5')).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('doodle-expansion-v1') || '{}'));
  expect(saved.abilityLevels.chain).toBe(1);
  expect(saved.coins).toBe(205);
  await page.getByRole('button', { name: /Treino/ }).click();
  await page.getByRole('button', { name: /TESTAR Raio em cadeia/ }).click();
  await expect(page.locator('.training-stats')).toContainText('1');
  await page.reload();
  await page.getByRole('button', { name: /Habilidades/ }).click();
  await expect(page.getByText('NÍVEL 1/5')).toBeVisible();
});

test('expansion layout fits mobile screens', async ({ page }) => {
  await page.goto('/');
  const width = await page.evaluate(() => ({ screen: innerWidth, page: document.documentElement.scrollWidth }));
  expect(width.page).toBeLessThanOrEqual(width.screen);
});

test('all expansion sections open and cosmetic purchases persist', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('doodle-expansion-v1')) localStorage.setItem('doodle-expansion-v1', JSON.stringify({ coins: 500 }));
  });
  await page.goto('/');
  for (const tab of ['Cartas', 'Eventos', 'Mapas', 'Monstros', 'Conquistas', 'Diários', 'Equipamentos', 'Visuais', 'Treino', 'Galeria']) {
    await page.getByRole('button', { name: new RegExp(tab) }).click();
    await expect(page.locator('.exp-panel')).toBeVisible();
  }
  await page.getByRole('button', { name: /Visuais/ }).click();
  await page.getByRole('button', { name: /COMPRAR · ✦ 80/ }).click();
  await expect(page.getByRole('button', { name: 'EQUIPADO' })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('doodle-expansion-v1') || '{}'));
  expect(saved.skins).toContain('blue-ink');
  expect(saved.equippedSkin).toBe('blue-ink');
});
