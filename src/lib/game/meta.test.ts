import { describe, expect, it } from "vitest";
import { DEFAULT_META, parseMeta, purchaseUpgrade, settleRun } from "./meta";

describe("permanent progression", () => {
  it("awards ink and records a completed run", () => {
    const next = settleRun(DEFAULT_META, { kills: 12, wave: 3 });
    expect(next.ink).toBe(8);
    expect(next.completedRuns).toBe(1);
    expect(next.lifetimeKills).toBe(12);
    expect(next.bestWave).toBe(3);
  });

  it("unlocks permanent rewards only once their milestones are reached", () => {
    const first = settleRun(DEFAULT_META, { kills: 50, wave: 5 });
    expect(first.unlocked).toEqual(["golden-margin", "star-stamp", "ink-master"]);
    const second = settleRun(first, { kills: 1, wave: 1 });
    expect(second.unlocked).toEqual(first.unlocked);
  });

  it("purchases permanent upgrades with ink and keeps them after a run", () => {
    const funded = { ...DEFAULT_META, ink: 30 };
    const bought = purchaseUpgrade(funded, "reinforced-paper");
    expect(bought.ink).toBe(10);
    expect(bought.purchases).toEqual(["reinforced-paper"]);
    expect(purchaseUpgrade(bought, "reinforced-paper")).toEqual(bought);
    expect(settleRun(bought, { kills: 0, wave: 1 }).purchases).toEqual(["reinforced-paper"]);
  });

  it("does not allow purchases without enough ink", () => {
    expect(purchaseUpgrade(DEFAULT_META, "ink-magnet")).toEqual(DEFAULT_META);
  });

  it("recovers safely from invalid or incomplete local save data", () => {
    expect(parseMeta("{bad")).toEqual(DEFAULT_META);
    expect(parseMeta('{"ink":5,"purchases":["ink-magnet"]}')).toMatchObject({ ink: 5, lifetimeKills: 0, unlocked: [], purchases: ["ink-magnet"] });
    expect(parseMeta('{"ink":"Infinity","lifetimeKills":-4,"bestWave":"NaN","completedRuns":3.8,"unlocked":["bad","golden-margin","golden-margin"],"purchases":["bad","ink-magnet","ink-magnet"]}')).toMatchObject({ ink: 0, lifetimeKills: 0, bestWave: 0, completedRuns: 3, unlocked: ["golden-margin"], purchases: ["ink-magnet"] });
    expect(settleRun(DEFAULT_META, { kills: Number.NaN, wave: Number.POSITIVE_INFINITY }).ink).toBe(2);
  });
});
