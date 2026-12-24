import { describe, expect, it } from "vitest";
import { canSpawnBoss, cumulative, damageValue, freshLevels, offerCards, shieldValue, slimeChildren } from "./rules";

describe("game rules", () => {
  it("calculates damage and protection upgrades", () => {
    const levels = freshLevels();
    expect(damageValue(levels)).toBe(10);
    levels.damage = 2;
    levels.shield = 1;
    expect(damageValue(levels)).toBe(25);
    expect(shieldValue(levels)).toBe(0.05);
  });

  it("caps cumulative upgrade values", () => {
    expect(cumulative(3)).toBe(30);
    expect(cumulative(9)).toBe(30);
  });

  it("offers at most three distinct valid cards", () => {
    const offers = offerCards(freshLevels(), 100, 100, () => 0.5);
    expect(offers).toHaveLength(3);
    expect(new Set(offers).size).toBe(3);
    expect(offers).not.toContain("heal");
  });

  it("splits slimes only for the first two generations", () => {
    expect(slimeChildren(0)).toBe(3);
    expect(slimeChildren(1)).toBe(3);
    expect(slimeChildren(2)).toBe(0);
  });

  it("spawns a boss only after the horde is cleared", () => {
    expect(canSpawnBoss(0, 0)).toBe(true);
    expect(canSpawnBoss(1, 0)).toBe(false);
    expect(canSpawnBoss(0, 2)).toBe(false);
  });
});