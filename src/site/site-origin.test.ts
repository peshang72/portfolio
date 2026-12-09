import { describe, expect, it } from "vitest";
import { siteOrigin } from "./site-origin";

describe("the site's origin, for absolute URLs", () => {
  it("is SITE_URL when set, without a trailing slash", () => {
    expect(siteOrigin({ SITE_URL: "https://peshang.dev/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe(
      "https://peshang.dev",
    );
  });

  it("is the Vercel production domain, over https, when SITE_URL is not set", () => {
    expect(siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app" })).toBe("https://portfolio.vercel.app");
  });

  it("is the local dev server otherwise", () => {
    expect(siteOrigin({})).toBe("http://localhost:3000");
  });

  it("refuses a SITE_URL that is not an http(s) origin, naming the setting", () => {
    expect(() => siteOrigin({ SITE_URL: "peshang.dev" })).toThrow(/SITE_URL/);
    expect(() => siteOrigin({ SITE_URL: "https://peshang.dev/portfolio" })).toThrow(/SITE_URL/);
  });
});
