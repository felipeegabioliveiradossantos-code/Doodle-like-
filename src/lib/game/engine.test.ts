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