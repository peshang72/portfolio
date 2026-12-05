import { describe, expect, it } from "vitest";
import { accentContrast, contrastRatio } from "./contrast";

describe("contrast ratio", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
    // The well-known grey that just misses AA on white.
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    // Order does not matter.
    expect(contrastRatio("#FFFFFF", "#777777")).toBeCloseTo(4.48, 2);
  });
});

describe("the accent colour against the dark background", () => {
  it.each(["#8B7CFF", "#4FD1C5", "#FFFFFF"])("reads well: %s", (accent) => {
    expect(accentContrast(accent)).toMatchObject({ readable: true });
  });

  it.each(["#1E1B4B", "#0B0D12", "#3B3B3B", "#5B21B6"])("is too dark to read: %s", (accent) => {
    expect(accentContrast(accent)).toMatchObject({ readable: false });
  });

  it("gives no verdict for a colour it cannot read", () => {
    expect(accentContrast("violet")).toBeNull();
  });
});
