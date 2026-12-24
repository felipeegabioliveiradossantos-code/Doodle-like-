import { describe, expect, it } from "vitest";
import { GameEngine } from "./engine";

describe("game engine", () => {
  it("starts a fresh run with a first wave", () => {
    const game = new GameEngine();
    expect(game.mode).toBe("playing");
    expect(game.wave).toBe(1);
    expect(game.hp).toBe(game.maxHp);
    expect(game.pending).toBe(10);
  });

  it("does not advance the simulation while paused", () => {
    const game = new GameEngine();
    const startX = game.x;
    game.mode = "paused";
    game.input.x = 1;
    game.update(1);
    expect(game.x).toBe(startX);
    expect(game.time).toBe(0);
  });

  it("moves the player while the run is active", () => {
    const game = new GameEngine();
    const startX = game.x;
    game.input.x = 1;
    game.update(0.25);
    expect(game.x).toBeGreaterThan(startX);
  });

  it("creates the new charger and wisp enemy types", () => {
    const game = new GameEngine();
    game.spawn("charger", 100, 100);
    game.spawn("wisp", 200, 200);
    expect(game.enemies.map(enemy => enemy.kind)).toEqual(["charger", "wisp"]);
    expect(game.enemies.every(enemy => enemy.special === 0)).toBe(true);
  });

  it("makes wisps fire ink projectiles", () => {
    const game = new GameEngine();
    game.spawn("wisp", 100, 100);
    const wisp = game.enemies[0];
    if (wisp) wisp.shoot = 0;
    game.update(0.02);
    expect(game.projectiles.some(projectile => projectile.kind === "ink")).toBe(true);
  });

  it("alternates the giant boss on odd and even pages", () => {
    const game = new GameEngine();
    expect(game.snapshot().bossName).toBe("CENTOPEIA GIGANTE");
    game.wave = 2;
    expect(game.snapshot().bossName).toBe("SLIME GIGANTESCA");
    game.wave = 3;
    expect(game.snapshot().bossName).toBe("CENTOPEIA GIGANTE");
  });

  it("rotates page objectives between collecting, defeating and surviving", () => {
    const game = new GameEngine();
    expect(game.snapshot().objectiveType).toBe("collect");
    game.wave = 2;
    game.beginWave();
    expect(game.snapshot().objectiveType).toBe("defeat");
    game.wave = 3;
    game.beginWave();
    expect(game.snapshot().objectiveType).toBe("survive");
  });

  it("rewards the player once when a page objective is completed", () => {
    const game = new GameEngine();
    game.hp = 50;
    game.objectiveType = "defeat";
    game.objectiveTarget = 1;
    game.spawn("common", 100, 100);
    const enemy = game.enemies[0];
    if (enemy) enemy.hp = 0;
    game.update(0.01);
    expect(game.objectiveDone).toBe(true);
    expect(game.objectiveProgress).toBe(1);
    expect(game.hp).toBe(62);
    expect(game.xp).toBe(8);
  });

  it("applies permanent shop upgrades at the start of a run", () => {
    const game = new GameEngine(["reinforced-paper", "ink-magnet", "quick-sketch"]);
    expect(game.maxHp).toBe(115);
    expect(game.hp).toBe(115);
    expect(game.gemMagnetRange).toBe(125);
    expect(game.moveSpeed).toBe(178);
  });

  it("applies the permanent movement bonus vertically as well as horizontally", () => {
    const game = new GameEngine(["quick-sketch"]);
    const startY = game.y;
    game.input.y = 1;
    game.update(0.25);
    expect(game.y).toBe(startY + 178 * 0.25);
  });

  it("keeps the reinforced maximum health cap when clearing a page", () => {
    const game = new GameEngine(["reinforced-paper"]);
    game.hp = 90;
    game.mode = "playing";
    game.pending = 0;
    game.spawnedBoss = true;
    game.update(0.016);
    expect(game.mode).toBe("stage");
    expect(game.hp).toBe(110);
    expect(game.maxHp).toBe(115);
  });

  it("does not advance a survival mission while paused", () => {
    const game = new GameEngine();
    game.objectiveType = "survive";
    game.mode = "paused";
    game.update(10);
    expect(game.objectiveProgress).toBe(0);
  });

  it("spawns the correct boss after the normal enemies are cleared", () => {
    const oddPage = new GameEngine();
    oddPage.pending = 0;
    oddPage.update(0.016);
    expect(oddPage.mode).toBe("warning");
    oddPage.update(2.4);
    expect(oddPage.enemies.some(enemy => enemy.kind === "centipede")).toBe(true);

    const evenPage = new GameEngine();
    evenPage.wave = 2;
    evenPage.beginWave();
    evenPage.pending = 0;
    evenPage.update(0.016);
    evenPage.update(2.4);
    expect(evenPage.enemies.some(enemy => enemy.kind === "slime")).toBe(true);
  });

  it("spawns both advanced enemy types on the third page", () => {
    const game = new GameEngine();
    game.wave = 3;
    game.beginWave();
    game.spawnTimer = 0;
    game.update(0.01);
    game.pending = 17;
    game.spawnTimer = 0;
    game.update(0.01);
    expect(game.enemies.map(enemy => enemy.kind)).toContain("wisp");
    expect(game.enemies.map(enemy => enemy.kind)).toContain("charger");
  });

  it("splits a slime twice, then stops splitting", () => {
    const game = new GameEngine();
    game.spawn("slime", 100, 100, 0);
    const first = game.enemies[0];
    if (!first) throw new Error("slime was not spawned");
    game.kill(first);
    game.enemies = game.enemies.filter(enemy => enemy !== first);
    expect(game.enemies.filter(enemy => enemy.kind === "slime" && enemy.generation === 1)).toHaveLength(3);
    const child = game.enemies.find(enemy => enemy.generation === 1);
    if (!child) throw new Error("first slime child was not spawned");
    game.kill(child);
    game.enemies = game.enemies.filter(enemy => enemy !== child);
    expect(game.enemies.filter(enemy => enemy.kind === "slime" && enemy.generation === 2)).toHaveLength(3);
    const grandchild = game.enemies.find(enemy => enemy.generation === 2);
    if (!grandchild) throw new Error("second slime generation was not spawned");
    game.kill(grandchild);
    game.enemies = game.enemies.filter(enemy => enemy !== grandchild);
    expect(game.enemies.filter(enemy => enemy.generation === 3)).toHaveLength(0);
  });

  it("survives a 20-page progression stress test with both boss types", () => {
    const game = new GameEngine(["reinforced-paper", "ink-magnet", "quick-sketch"]);
    const chooseOfferedCards = () => {
      let guard = 0;
      while (game.mode === "cards" && game.offers.length && guard++ < 10) game.choose(game.offers[0]!);
    };
    for (let wave = 1; wave <= 20; wave++) {
      chooseOfferedCards();
      game.enemies = [];
      game.pending = 0;
      game.spawnedBoss = false;
      game.mode = "playing";
      const count = 10 + (wave - 1) * 5;
      for (let i = 0; i < count; i++) {
        const kind = wave >= 3 && i % 6 === 0 ? "wisp" : wave >= 3 && i % 6 === 3 ? "charger" : wave >= 2 && i % 4 === 0 ? "plant" : i % 4 === 2 ? "fast" : "common";
        game.spawn(kind);
        const enemy = game.enemies.pop();
        if (enemy) game.kill(enemy);
      }
      game.update(0.016);
      chooseOfferedCards();
      if (game.mode === "playing") game.update(0.016);
      expect(game.mode).toBe("warning");
      game.update(2.4);
      const boss = game.enemies.find(enemy => enemy.kind === "centipede" || enemy.kind === "slime");
      expect(boss).toBeDefined();
      if (boss) boss.hp = 0;
      game.update(0.016);
      while (game.enemies.length) {
        const minion = game.enemies.pop();
        if (minion) game.kill(minion);
      }
      for (let settle = 0; settle < 4 && game.snapshot().mode !== "stage"; settle++) {
        chooseOfferedCards();
        if (game.mode === "playing") game.update(0.016);
      }
      expect(game.mode).toBe("stage");
      expect(Number.isFinite(game.hp)).toBe(true);
      expect(game.hp).toBeLessThanOrEqual(game.maxHp);
      if (wave < 20) game.nextWave();
    }
    expect(game.wave).toBe(20);
    expect(game.kills).toBeGreaterThan(1000);
  });

  it("only accepts a card that was actually offered", () => {
    const game = new GameEngine();
    game.mode = "cards";
    game.offers = ["damage"];
    game.choose("shield");
    expect(game.levels.shield).toBe(0);
    game.choose("damage");
    expect(game.levels.damage).toBe(1);
    expect(game.mode).toBe("playing");
  });
});