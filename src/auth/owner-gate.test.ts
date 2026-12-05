import { describe, expect, it } from "vitest";
import { ownerOnly } from "./owner-gate";

const ownerGithubAccountId = "1001";
const gate = ownerOnly(ownerGithubAccountId);

// What better-auth hands its validateUserInfo hook after a GitHub sign-in.
// GitHub profiles carry a numeric id.
const githubSignIn = (id: unknown, action: "create-user" | "sign-in" | "link-account" = "sign-in") => ({
  user: { email: "someone@example.com" },
  source: { action, method: "oauth", oauth: { providerId: "github", profile: { id, login: "someone" } } },
});

describe("the Owner-only sign-in gate", () => {
  it.each(["create-user", "sign-in", "link-account"] as const)(
    "lets the Owner's GitHub account through (%s)",
    (action) => {
      expect(gate(githubSignIn(1001, action))).toBeUndefined();
    },
  );

  it.each(["create-user", "sign-in", "link-account"] as const)(
    "refuses any other GitHub account (%s)",
    (action) => {
      expect(gate(githubSignIn(2002, action))).toEqual({ error: "not_owner", errorDescription: expect.any(String) });
    },
  );

  it("refuses a profile with no GitHub id", () => {
    expect(gate(githubSignIn(undefined))).toMatchObject({ error: "not_owner" });
  });

  it("refuses any way in that is not GitHub", () => {
    expect(
      gate({ user: { email: "someone@example.com" }, source: { action: "create-user", method: "email-password" } }),
    ).toMatchObject({ error: "not_owner" });
  });

  it("refuses everyone when no Owner is configured", () => {
    expect(ownerOnly("")(githubSignIn(""))).toMatchObject({ error: "not_owner" });
  });
});
