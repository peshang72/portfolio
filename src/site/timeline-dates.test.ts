import { describe, expect, it } from "vitest";
import { timelineDates } from "./timeline-dates";

describe("a Timeline Entry's dates", () => {
  it("run from the start month to the end month", () => {
    expect(timelineDates({ startMonth: "2024-03", endMonth: "2025-12" })).toEqual({
      start: "Mar 2024",
      end: "Dec 2025",
      text: "Mar 2024 – Dec 2025",
    });
  });

  it("read Present when the entry has no end month", () => {
    expect(timelineDates({ startMonth: "2018-01", endMonth: null })).toEqual({
      start: "Jan 2018",
      end: "Present",
      text: "Jan 2018 – Present",
    });
  });
});
