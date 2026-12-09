import { describe, expect, it } from "vitest";
import { skillInputFromForm } from "./skill-form-data";

function form(entries: [string, string][]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("reading the Skill form", () => {
  it("reads every field as typed, leaving the tidying to validation", () => {
    expect(skillInputFromForm(form([["name", " React "], ["group", "Frontend"]]))).toEqual({ name: " React ", group: "Frontend" });
  });

  it("reads missing fields as empty", () => {
    expect(skillInputFromForm(form([]))).toEqual({ name: "", group: "" });
  });
});
