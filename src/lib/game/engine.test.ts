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