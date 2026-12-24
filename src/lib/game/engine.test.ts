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