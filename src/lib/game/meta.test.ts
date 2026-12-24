import { describe, expect, it } from "vitest";
import { DEFAULT_META, parseMeta, settleRun } from "./meta";

describe("permanent progression", () => {
  it("awards ink and records a completed run", () => {
    const next = settleRun(DEFAULT_META, { kills: 12, wave: 3 });
    expect(next.ink).toBe(10);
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

  it("recovers safely from invalid or incomplete local save data", () => {
    expect(parseMeta("{bad")).toEqual(DEFAULT_META);
    expect(parseMeta('{"ink":5}')).toMatchObject({ ink: 5, lifetimeKills: 0, unlocked: [] });
  });
});
