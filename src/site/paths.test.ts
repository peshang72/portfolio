import { describe, expect, it } from "vitest";
import { projectsFilteredPath, technologyFrom } from "./paths";

describe("a filtered /projects URL", () => {
  it("names the technology, encoded, and reads back as the same technology", () => {
    const path = projectsFilteredPath("C++ & Node.js");

    expect(path).toBe("/projects?technology=C%2B%2B+%26+Node.js");
    const params = Object.fromEntries(new URL(path, "https://example.com").searchParams);
    expect(technologyFrom(params)).toBe("C++ & Node.js");
  });

  it("is plain /projects when nothing is chosen", () => {
    expect(projectsFilteredPath(null)).toBe("/projects");
  });

  it("is read as no filter when the parameter is missing or blank, and as the first when repeated", () => {
    expect(technologyFrom({})).toBeNull();
    expect(technologyFrom({ technology: "  " })).toBeNull();
    expect(technologyFrom({ technology: ["React", "Vue"] })).toBe("React");
  });
});
