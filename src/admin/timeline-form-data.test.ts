import { describe, expect, it } from "vitest";
import { timelineEntryInputFromForm } from "./timeline-form-data";

function form(entries: [string, string][]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("reading the Timeline Entry form", () => {
  it("reads every field as typed, leaving the tidying to validation", () => {
    const input = timelineEntryInputFromForm(
      form([
        ["kind", "education"],
        ["title", " BSc Computer Science "],
        ["organisation", "University of Sulaimani"],
        ["startMonth", "2018-09"],
        ["endMonth", "2022-06"],
        ["description", "Graduated with honours."],
      ]),
    );

    expect(input).toEqual({
      kind: "education",
      title: " BSc Computer Science ",
      organisation: "University of Sulaimani",
      startMonth: "2018-09",
      endMonth: "2022-06",
      description: "Graduated with honours.",
    });
  });

  it("reads a blank end month as current, and missing fields as empty", () => {
    expect(timelineEntryInputFromForm(form([["endMonth", " "]]))).toEqual({
      kind: "",
      title: "",
      organisation: "",
      startMonth: "",
      endMonth: null,
      description: "",
    });
  });
});
