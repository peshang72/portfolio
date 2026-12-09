import { describe, expect, it } from "vitest";
import { caseStudyMetadata, homeMetadata, missingCaseStudyMetadata, projectsMetadata, sitemapEntries } from "./seo";

const profile = {
  name: "Peshang Pshtiwan",
  role: "Full-stack developer",
  heroText: "I build fast, careful web apps.",
  bio: "First paragraph of the bio.\n\nSecond paragraph.",
};

const project = {
  slug: "salon-booking",
  title: "Salon Booking",
  summary: "Online booking for hair salons.",
  status: "published" as const,
};

describe("page titles and descriptions", () => {
  it("are unique to each public page, and name the Owner", () => {
    const titles = [homeMetadata(profile), projectsMetadata(profile), caseStudyMetadata(project, profile)].map(
      (metadata) => metadata.title,
    );

    expect(titles).toEqual([
      { absolute: "Peshang Pshtiwan · Full-stack developer" },
      { absolute: "Projects · Peshang Pshtiwan" },
      { absolute: "Salon Booking · Peshang Pshtiwan" },
    ]);
  });

  it("describe the home page by the hero text, else the bio's first paragraph, else the role", () => {
    expect(homeMetadata(profile).description).toBe("I build fast, careful web apps.");
    expect(homeMetadata({ ...profile, heroText: "" }).description).toBe("First paragraph of the bio.");
    expect(homeMetadata({ ...profile, heroText: "", bio: "" }).description).toBe(
      "Peshang Pshtiwan, Full-stack developer.",
    );
  });

  it("describe a Case Study by its summary, or say whose it is when there is none", () => {
    expect(caseStudyMetadata(project, profile).description).toBe("Online booking for hair salons.");
    expect(caseStudyMetadata({ ...project, summary: "" }, profile).description).toBe(
      "Salon Booking: a Case Study by Peshang Pshtiwan.",
    );
  });

  it("shorten a long description at a word, to fit a search result", () => {
    const description = homeMetadata({ ...profile, heroText: "word ".repeat(60) }).description!;

    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).toMatch(/word…$/);
  });

  it("give each page its canonical URL, and a link preview with the same title", () => {
    const metadata = caseStudyMetadata(project, profile);

    expect(metadata.alternates?.canonical).toBe("/projects/salon-booking");
    expect(metadata.openGraph).toMatchObject({
      title: "Salon Booking · Peshang Pshtiwan",
      description: "Online booking for hair salons.",
      url: "/projects/salon-booking",
      siteName: "Peshang Pshtiwan",
    });
    expect(projectsMetadata(profile).alternates?.canonical).toBe("/projects");
    expect(homeMetadata(profile).alternates?.canonical).toBe("/");
  });

  it("give a slug with no Published Project a title and description of its own, kept out of search results", () => {
    const metadata = missingCaseStudyMetadata(profile);

    expect(metadata.title).toEqual({ absolute: "Project not found · Peshang Pshtiwan" });
    expect(metadata.description).toBe("This project isn't here. The rest of Peshang Pshtiwan's work is on the Projects page.");
    expect(metadata.robots).toEqual({ index: false });
  });

  it("mark a Draft preview as such, and keep it out of search results", () => {
    const metadata = caseStudyMetadata({ ...project, status: "draft" }, profile);

    expect(metadata.title).toEqual({ absolute: "Salon Booking (Draft preview) · Peshang Pshtiwan" });
    expect(metadata.robots).toEqual({ index: false });
  });
});

describe("the sitemap", () => {
  const origin = "https://peshang.dev";

  it("lists the home page, /projects and each given Case Study, as absolute URLs", () => {
    const entries = sitemapEntries(origin, [
      { slug: "salon-booking", updatedAt: new Date("2026-03-01T00:00:00Z") },
      { slug: "chess-analyzer", updatedAt: new Date("2026-05-10T00:00:00Z") },
    ]);

    expect(entries.map((entry) => entry.url)).toEqual([
      "https://peshang.dev/",
      "https://peshang.dev/projects",
      "https://peshang.dev/projects/salon-booking",
      "https://peshang.dev/projects/chess-analyzer",
    ]);
  });

  it("dates each Case Study by its last change, and /projects by the latest of them", () => {
    const entries = sitemapEntries(origin, [
      { slug: "salon-booking", updatedAt: new Date("2026-03-01T00:00:00Z") },
      { slug: "chess-analyzer", updatedAt: new Date("2026-05-10T00:00:00Z") },
    ]);

    expect(entries.find((entry) => entry.url.endsWith("/salon-booking"))?.lastModified).toEqual(
      new Date("2026-03-01T00:00:00Z"),
    );
    expect(entries.find((entry) => entry.url.endsWith("/projects"))?.lastModified).toEqual(
      new Date("2026-05-10T00:00:00Z"),
    );
  });

  it("lists only the home page and /projects when nothing is Published", () => {
    expect(sitemapEntries(origin, []).map((entry) => entry.url)).toEqual([
      "https://peshang.dev/",
      "https://peshang.dev/projects",
    ]);
  });
});
