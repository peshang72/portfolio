import { describe, expect, it } from "vitest";
import { heroSteps } from "./hero-steps";

describe("heroSteps", () => {
  it("reveals the hero text word by word, each 60ms after the last, from the given start", () => {
    expect(heroSteps("I build  calm\ninterfaces", 200)).toEqual([
      { word: "I", delay: 200 },
      { word: "build", delay: 260 },
      { word: "calm", delay: 320 },
      { word: "interfaces", delay: 380 },
    ]);
  });

  it("draws a long hero text closer together, so its last word starts no more than 900ms after its first", () => {
    // 31 words: 30 gaps share the 900ms, 30ms each.
    const text = Array.from({ length: 31 }, (_, index) => `w${index}`).join(" ");
    const steps = heroSteps(text, 200);
    expect(steps[0]).toEqual({ word: "w0", delay: 200 });
    expect(steps[1]).toEqual({ word: "w1", delay: 230 });
    expect(steps[30]).toEqual({ word: "w30", delay: 1100 });
  });

  it("has no steps for empty hero text", () => {
    expect(heroSteps("  \n ", 200)).toEqual([]);
  });
});
