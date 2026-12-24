import { describe, expect, it } from "vitest";
import { createGameAudio } from "./audio";

describe("procedural game audio", () => {
  it("can be configured and disposed without requiring audio permission at startup", () => {
    const audio = createGameAudio();
    expect(() => {
      audio.setMusicVolume(0.35);
      audio.setSfxVolume(0.8);
      audio.setMuted(true);
      audio.play("gem");
      audio.startMusic("menu");
      audio.setScene("boss");
      audio.unlock();
      audio.dispose();
    }).not.toThrow();
  });

  it("accepts zero volume and mute as valid settings", () => {
    const audio = createGameAudio();
    expect(() => {
      audio.setMusicVolume(0);
      audio.setSfxVolume(0);
      audio.setMuted(true);
      audio.dispose();
    }).not.toThrow();
  });
});
