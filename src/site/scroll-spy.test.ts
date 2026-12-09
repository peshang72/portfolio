import { describe, expect, it } from "vitest";
import { activeSection } from "./scroll-spy";

// Each section's top, in pixels from the top of the screen; the probe is the line a section's top must pass.
const sections = [
  { id: "home", top: -900 },
  { id: "about", top: -200 },
  { id: "projects", top: 400 },
  { id: "contact", top: 1400 },
];

describe("activeSection", () => {
  it("is the last section whose top has passed the probe line", () => {
    expect(activeSection(sections, { probe: 300, atBottom: false })).toBe("about");
  });

  it("is the last section once the page can scroll no further, even if that section is too short to reach the probe", () => {
    expect(activeSection(sections, { probe: 300, atBottom: true })).toBe("contact");
  });

  it("is the first section while no section has reached the probe yet", () => {
    const belowTheProbe = [
      { id: "home", top: 112 },
      { id: "about", top: 900 },
    ];
    expect(activeSection(belowTheProbe, { probe: 100, atBottom: false })).toBe("home");
  });

  it("is nothing on a page without sections", () => {
    expect(activeSection([], { probe: 300, atBottom: true })).toBeNull();
  });
});
