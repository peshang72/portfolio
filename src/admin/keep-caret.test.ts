import { describe, expect, it } from "vitest";
import { endOfChange, keepCaret } from "./keep-caret";

describe("the Owner's caret, when an upload changes the body", () => {
  const before = "Intro\n\n![Uploading a…](uploading:1)\n\nOutro";
  const after = "Intro\n\n![a](https://x.example/a.png)\n\nOutro";

  it("stays put when the change is after it", () => {
    expect(keepCaret(before, after, 3)).toBe(3);
  });

  it("moves with the text when the change is before it", () => {
    const inOutro = before.lastIndexOf("tro");
    expect(after.slice(keepCaret(before, after, inOutro))).toBe("tro");
  });

  it("lands at the end of the new text when it was inside what changed", () => {
    const inPlaceholder = before.indexOf("loading");
    // The closing bracket is in both versions, so the changed text ends just before it.
    expect(after.slice(0, keepCaret(before, after, inPlaceholder))).toBe("Intro\n\n![a](https://x.example/a.png");
  });

  it("follows an insertion in front of it", () => {
    expect(keepCaret("abc", "XXabc", 1)).toBe(3);
    expect(keepCaret("abc", "aXXbc", 1)).toBe(1);
  });

  it("stays at the very end, or the very start, of the body", () => {
    expect(keepCaret("abc", "abcXX", 3)).toBe(3);
    expect(keepCaret("abc", "XXabc", 0)).toBe(0);
  });

  it("follows a removal in front of it", () => {
    expect(keepCaret("aXXbc", "abc", 4)).toBe(2);
  });

  it("stays put when nothing changed", () => {
    expect(keepCaret("abc", "abc", 2)).toBe(2);
  });
});

describe("the end of what changed", () => {
  it("is just after the text an upload inserted, so typing goes on after a dropped or pasted file", () => {
    expect(endOfChange("Intro\n\nOutro", "Intro\n\n![Uploading a…](uploading:1)\n\nOutro")).toBe(
      "Intro\n\n![Uploading a…](uploading:1)\n\n".length,
    );
  });

  it("is where the text was taken out, for a removal", () => {
    expect(endOfChange("aXXbc", "abc")).toBe(1);
  });
});
