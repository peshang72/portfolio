import { describe, expect, it } from "vitest";
import { serviceInputFromForm } from "./service-form-data";

function form(entries: [string, string][]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("reading the Service form", () => {
  it("reads every field as typed, leaving the tidying to validation", () => {
    const input = serviceInputFromForm(
      form([
        ["title", " Web apps "],
        ["description", "Full-stack."],
        ["icon", "code"],
      ]),
    );

    expect(input).toEqual({ title: " Web apps ", description: "Full-stack.", icon: "code" });
  });

  it("reads no icon as none, and missing fields as empty", () => {
    expect(serviceInputFromForm(form([["icon", ""]]))).toEqual({ title: "", description: "", icon: null });
  });
});
