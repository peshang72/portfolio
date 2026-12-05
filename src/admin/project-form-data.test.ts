import { describe, expect, it } from "vitest";
import { projectInputFromForm } from "./project-form-data";

function form(entries: [string, string][]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("reading the Project form", () => {
  it("reads every field, splitting the stack at commas and leaving the tidying to validation", () => {
    const input = projectInputFromForm(
      form([
        ["title", "Hair Salon"],
        ["slug", "hair-salon"],
        ["summary", "Online booking."],
        ["coverUrl", "https://abc.public.blob.vercel-storage.com/projects/cover-a1.mp4"],
        ["coverKind", "video"],
        ["role", "Solo developer"],
        ["year", "2026"],
        ["stack", "Next.js, Postgres ,, Drizzle"],
        ["liveUrl", "https://salon.example.com"],
        ["sourceUrl", ""],
        ["body", "## Problem\n\nPhones."],
      ]),
    );

    expect(input).toEqual({
      title: "Hair Salon",
      slug: "hair-salon",
      summary: "Online booking.",
      cover: { url: "https://abc.public.blob.vercel-storage.com/projects/cover-a1.mp4", kind: "video" },
      role: "Solo developer",
      year: 2026,
      stack: ["Next.js", " Postgres ", "", " Drizzle"],
      liveUrl: "https://salon.example.com",
      sourceUrl: null,
      body: "## Problem\n\nPhones.",
    });
  });

  it("reads missing fields as empty: no cover, no year, no links", () => {
    expect(projectInputFromForm(form([]))).toEqual({
      title: "",
      slug: "",
      summary: "",
      cover: null,
      role: "",
      year: null,
      stack: [],
      liveUrl: null,
      sourceUrl: null,
      body: "",
    });
  });

  it("keeps a year that is not a number, for validation to catch", () => {
    expect(projectInputFromForm(form([["year", "last year"]])).year).toBeNaN();
  });
});
