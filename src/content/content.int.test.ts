import { describe, expect, it } from "vitest";
import { testDb } from "@/db/testing";
import { seedContent } from "./seed";
import { asVisitor } from "./test-content";

describe("the Profile", () => {
  it("reads the seeded Profile, with the default violet accent", async () => {
    await seedContent(testDb);

    const profile = await asVisitor().getProfile();

    expect(profile).toMatchObject({
      name: "Peshang",
      role: "Full-stack developer",
      accentColour: "#8B7CFF",
      socialLinks: [{ label: "GitHub", url: "https://github.com/peshang72" }],
    });
  });

  // Runs after the test above seeded one, so it also shows the test database
  // is emptied between tests.
  it("reads no Profile before one is seeded", async () => {
    expect(await asVisitor().getProfile()).toBeNull();
  });
});
