const { test, expect } = require('@playwright/test');
const { spawn } = require('node:child_process');
const path = require('node:path');
let server;
test.beforeAll(async () => {
  server = spawn(process.execPath, ['-e', "require('http').createServer((q,s)=>{require('fs').createReadStream('index.html').pipe(s)}).listen(4173)"], { cwd: process.cwd(), stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 700));
});
test.afterAll(() => { if (server) server.kill(); });
test.beforeEach(async ({ page }) => { await page.goto('http://127.0.0.1:4173'); });
test('menu, guia e configurações funcionam', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'DOODLE-LIKE' })).toBeVisible();
  await page.getByRole('button', { name: 'Como jogar' }).click();
  await expect(page.getByText('Como jogar')).toBeVisible();
  await page.getByRole('button', { name: 'VOLTAR' }).click();
  await page.getByRole('button', { name: /Configurações/ }).click();
  await expect(page.getByText('Efeitos sonoros')).toBeVisible();
  await page.getByRole('button', { name: 'SALVAR E VOLTAR' }).click();
});
test('começa, pausa e retoma a partida', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await expect(page.locator('#overlay')).toHaveClass(/hidden/);
  await page.locator('#pauseBtn').click();
  await expect(page.getByText('Pausado')).toBeVisible();
  await page.getByRole('button', { name: /CONTINUAR/ }).click();
  await expect(page.locator('#overlay')).toHaveClass(/hidden/);
});
test('interface se adapta ao celular e controle touch existe', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await expect(page.locator('#stickBase')).toBeVisible();
  await expect(page.locator('#gameCanvas')).toBeVisible();
  const size = await page.locator('#paper').evaluate(el => ({w:el.clientWidth,h:el.clientHeight}));
  expect(size.w).toBeGreaterThan(300);
  expect(size.h).toBeGreaterThan(600);
});
test('canvas desenha o campo e HUD inicia com 100 de vida', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await expect(page.locator('#hpText')).toHaveText('100');
  const dimensions = await page.locator('#gameCanvas').evaluate(el => ({w:el.width,h:el.height}));
  expect(dimensions.w).toBeGreaterThan(0);
  expect(dimensions.h).toBeGreaterThan(0);
  const state = await page.evaluate(() => window.__DOODLE_TEST__.getState());
  expect(state).toBe('playing');
});
test('cartas de melhoria e tela de fim de jogo funcionam', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await page.evaluate(() => window.__DOODLE_TEST__.openCards());
  await expect(page.getByText('Escolha uma carta!')).toBeVisible();
  await expect(page.locator('.cardChoice')).toHaveCount(3);
  await page.locator('.cardChoice').first().click();
  await expect(page.locator('#overlay')).toHaveClass(/hidden/);
  await page.evaluate(() => window.__DOODLE_TEST__.endGame(false));
  await expect(page.getByText('FIM DE JOGO')).toBeVisible();
  await page.getByRole('button', { name: /JOGAR NOVAMENTE/ }).click();
  await expect(page.locator('#overlay')).toHaveClass(/hidden/);
});
test('movimento e entrada do chefe após limpar a horda', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await page.waitForTimeout(250);
  const before = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(before.enemies).toBeGreaterThan(0);
  expect(before.bosses).toBe(0);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(250);
  await page.keyboard.up('ArrowRight');
  const moved = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(moved.x).toBeGreaterThan(before.x);
  await page.evaluate(() => window.__DOODLE_TEST__.clearHorde());
  await page.waitForTimeout(100);
  const boss = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(boss.bosses).toBe(1);
});
test('cartas aplicam cura, dano, escudo e evolução de arma', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await page.evaluate(() => window.__DOODLE_TEST__.setHp(40));
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('heal'));
  let stats = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(stats.hp).toBe(90);
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('damage'));
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('shield'));
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('weapon'));
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('weapon'));
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('blades'));
  await page.evaluate(() => window.__DOODLE_TEST__.applyCard('trap'));
  stats = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(stats.damage).toBe(55);
  expect(stats.shield).toBeCloseTo(0.05);
  expect(stats.weapon).toBe(2);
  expect(stats.bladeLevel).toBe(1);
  expect(stats.trapLevel).toBe(1);
});
test('slime gigante gera minis e cada mini gera três slimes pequenos', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  await page.evaluate(() => window.__DOODLE_TEST__.debugSlimeSplit());
  const stats = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(stats.minis).toBe(2);
  expect(stats.tinies).toBe(3);
});
test('espada ataca automaticamente o inimigo mais próximo', async ({ page }) => {
  await page.getByRole('button', { name: /COMEÇAR A AVENTURA/ }).click();
  const before = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  await page.evaluate(() => window.__DOODLE_TEST__.debugSpawnWeakEnemy());
  await page.waitForTimeout(180);
  const after = await page.evaluate(() => window.__DOODLE_TEST__.getStats());
  expect(after.kills).toBeGreaterThan(before.kills);
});