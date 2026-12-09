import { describe, expect, it, vi } from "vitest";
import { contentTags, NotOwnerError, ProjectNotFoundError, type Content, type ProjectInput } from "./content";
import { testDb } from "@/db/testing";
import { seedContent } from "./seed";
import { asOtherAccount, asOwner, asVisitor } from "./test-content";

/** A complete Project as the Owner fills in the form; tests override what they are about. */
const input = (overrides: Partial<ProjectInput> = {}): ProjectInput => ({
  title: "Hair Salon",
  slug: "",
  summary: "Online booking for salons.",
  cover: null,
  role: "Solo developer",
  year: 2026,
  stack: ["Next.js", "Postgres"],
  liveUrl: "https://salon.example.com",
  sourceUrl: null,
  body: "## The problem\n\nPhone bookings.",
  ...overrides,
});

/** Creates a Project as the Owner and hands back its id, failing the test if it was refused. */
async function created(overrides: Partial<ProjectInput> = {}) {
  const result = await asOwner().createProject(input(overrides));
  if (!result.ok) throw new Error(`Expected the Project to be created: ${JSON.stringify(result.errors)}`);
  return result;
}

describe("a Draft", () => {
  it("is never in any Visitor read", async () => {
    const { slug } = await created();

    expect(await asVisitor().listPublishedProjects()).toEqual([]);
    expect(await asVisitor().getPublishedProject(slug)).toBeNull();
  });
});

describe("previewing a Draft", () => {
  it("lets the Owner read any Project by its slug, Draft or Published", async () => {
    const draft = await created({ title: "Hair Salon" });
    const published = await created({ title: "Chess Analyzer" });
    await asOwner().publishProject(published.id);

    expect(await asOwner().getProjectBySlug(draft.slug)).toMatchObject({ title: "Hair Salon", status: "draft" });
    expect(await asOwner().getProjectBySlug(published.slug)).toMatchObject({ title: "Chess Analyzer", status: "published" });
  });

  it("finds nothing for a slug no Project has", async () => {
    expect(await asOwner().getProjectBySlug("nothing-here")).toBeNull();
  });
});

describe("the slug", () => {
  it("is made from the title when left blank", async () => {
    expect(await created({ title: "  Café Chess: Analyzer!  ", slug: "" })).toMatchObject({ slug: "cafe-chess-analyzer" });
  });

  it("is the Owner's own when typed, made URL-safe", async () => {
    expect(await created({ title: "Hair Salon", slug: "My Salon App" })).toMatchObject({ slug: "my-salon-app" });
  });

  it("is refused on create when another Project has it, and nothing is saved", async () => {
    await created({ title: "Hair Salon" });

    const result = await asOwner().createProject(input({ title: "Something else", slug: "hair-salon" }));

    expect(result).toEqual({ ok: false, errors: { slug: expect.stringMatching(/already/) } });
    expect(await asOwner().listProjects()).toHaveLength(1);
  });

  it("is refused on create when the title would make one another Project has", async () => {
    await created({ title: "Hair Salon" });

    expect(await asOwner().createProject(input({ title: "Hair  salon" }))).toMatchObject({
      ok: false,
      errors: { slug: expect.any(String) },
    });
  });

  it("is refused when it has no letters or digits", async () => {
    expect(await asOwner().createProject(input({ title: "!!!", slug: "" }))).toMatchObject({
      ok: false,
      errors: { slug: expect.any(String) },
    });
  });
});

describe("updating a Project", () => {
  it("saves every field, and the Owner reads it back by id", async () => {
    const { id } = await created();
    const changed = input({
      title: "Salon Booking",
      slug: "salon-booking",
      summary: "Bookings for every salon.",
      role: "Lead developer",
      year: 2025,
      stack: ["Next.js", "Drizzle"],
      liveUrl: null,
      sourceUrl: "https://github.com/example/salon",
      body: "Rewritten.",
    });

    expect(await asOwner().updateProject(id, changed)).toEqual({ ok: true, id, slug: "salon-booking", replacedCover: null });

    expect(await asOwner().getProject(id)).toMatchObject({
      title: "Salon Booking",
      slug: "salon-booking",
      summary: "Bookings for every salon.",
      role: "Lead developer",
      year: 2025,
      stack: ["Next.js", "Drizzle"],
      liveUrl: null,
      sourceUrl: "https://github.com/example/salon",
      body: "Rewritten.",
      coverUrl: null,
      status: "draft",
    });
  });

  it("trims the stack, dropping blank and repeated items", async () => {
    const { id } = await created();

    await asOwner().updateProject(id, input({ stack: [" Next.js ", "", "Postgres", "Next.js"] }));

    expect(await asOwner().getProject(id)).toMatchObject({ stack: ["Next.js", "Postgres"] });
  });

  it("keeps its own slug without calling it taken", async () => {
    const { id } = await created({ title: "Hair Salon" });

    expect(await asOwner().updateProject(id, input({ title: "Hair Salon", summary: "New." }))).toMatchObject({ ok: true });
  });

  it("refuses a slug another Project has, and saves nothing", async () => {
    await created({ title: "Hair Salon" });
    const { id } = await created({ title: "Octa site" });

    const result = await asOwner().updateProject(id, input({ title: "Octa", slug: "hair-salon" }));

    expect(result).toEqual({ ok: false, errors: { slug: expect.stringMatching(/already/) } });
    expect(await asOwner().getProject(id)).toMatchObject({ title: "Octa site", slug: "octa-site" });
  });

  it("explains every invalid field, and saves nothing", async () => {
    const { id } = await created();

    const result = await asOwner().updateProject(
      id,
      input({ title: " ", year: 1066, liveUrl: "javascript:alert(1)", sourceUrl: "github.com/me" }),
    );

    expect(result).toEqual({
      ok: false,
      errors: { title: expect.any(String), slug: expect.any(String), year: expect.any(String), liveUrl: expect.any(String), sourceUrl: expect.any(String) },
    });
    expect(await asOwner().getProject(id)).toMatchObject({ title: "Hair Salon" });
  });

  it("moves a Published Project's Case Study to its new slug", async () => {
    const { id } = await created({ title: "Hair Salon" });
    await asOwner().publishProject(id);

    await asOwner().updateProject(id, input({ slug: "salon" }));

    expect(await asVisitor().getPublishedProject("hair-salon")).toBeNull();
    expect(await asVisitor().getPublishedProject("salon")).toMatchObject({ status: "published" });
  });

  it("fails for a Project that does not exist", async () => {
    await expect(asOwner().updateProject(999, input())).rejects.toThrow(ProjectNotFoundError);
    expect(await asOwner().getProject(999)).toBeNull();
  });
});

describe("deleting a Project", () => {
  it("removes it for the Owner and for Visitors", async () => {
    const { id, slug } = await created();
    await asOwner().publishProject(id);

    expect(await asOwner().deleteProject(id)).toEqual({ deletedCover: null });

    expect(await asOwner().getProject(id)).toBeNull();
    expect(await asVisitor().getPublishedProject(slug)).toBeNull();
    expect(await asVisitor().listPublishedProjects()).toEqual([]);
  });

  it("frees its slug for another Project", async () => {
    const { id } = await created({ title: "Hair Salon" });
    await asOwner().deleteProject(id);

    expect(await created({ title: "Hair Salon" })).toMatchObject({ slug: "hair-salon" });
  });

  it("fails for a Project that does not exist", async () => {
    await expect(asOwner().deleteProject(999)).rejects.toThrow(ProjectNotFoundError);
  });
});

describe("a Project's cover", () => {
  const store = "https://abc123.public.blob.vercel-storage.com";
  const image = { url: `${store}/projects/cover-a1.png`, kind: "image" } as const;
  const video = { url: `${store}/projects/cover-b2.mp4`, kind: "video" } as const;

  it("is shown to Visitors with its kind", async () => {
    const { id, slug } = await created({ cover: video });
    await asOwner().publishProject(id);

    expect(await asVisitor().getPublishedProject(slug)).toMatchObject({ coverUrl: video.url, coverKind: "video" });
  });

  it("is refused unless it was uploaded as a cover", async () => {
    for (const url of [`${store}/profile/photo-a1.png`, "https://example.com/projects/cover.png"]) {
      expect(await asOwner().createProject(input({ cover: { url, kind: "image" } }))).toMatchObject({
        ok: false,
        errors: { cover: expect.any(String) },
      });
    }
  });

  it("hands back the cover it replaced, so the file can be deleted", async () => {
    const { id } = await created({ cover: image });

    expect(await asOwner().updateProject(id, input({ cover: video }))).toMatchObject({ replacedCover: image.url });
    expect(await asOwner().updateProject(id, input({ cover: video }))).toMatchObject({ replacedCover: null });
    expect(await asOwner().updateProject(id, input({ cover: null }))).toMatchObject({ replacedCover: video.url });
  });

  it("is handed back when its Project is deleted", async () => {
    const { id } = await created({ cover: image });

    expect(await asOwner().deleteProject(id)).toEqual({ deletedCover: image.url });
  });
});

const sessionsThatAreNotTheOwner = [
  ["a Visitor, with no session", asVisitor],
  ["any GitHub account but the Owner's", asOtherAccount],
] as const;

describe("only the Owner", () => {
  /** Every write, run against an existing Project. */
  const writes: [string, (content: Content, id: number) => Promise<unknown>][] = [
    ["create a Project", (content) => content.createProject(input({ title: "Another" }))],
    ["update a Project", (content, id) => content.updateProject(id, input({ title: "Changed" }))],
    ["delete a Project", (content, id) => content.deleteProject(id)],
    ["publish a Project", (content, id) => content.publishProject(id)],
    ["unpublish a Project", (content, id) => content.unpublishProject(id)],
    ["feature a Project", (content, id) => content.featureProject(id)],
    ["stop Featuring a Project", (content, id) => content.unfeatureProject(id)],
    ["reorder the Projects", (content, id) => content.reorderProjects([id])],
  ];

  describe.each(sessionsThatAreNotTheOwner)("for %s", (_, contentAs) => {
    it.each(writes)("can %s: it is refused, changing and refreshing nothing", async (_, write) => {
      const { id } = await created();
      await asOwner().publishProject(id);
      const before = await asOwner().listProjects();
      const refresh = vi.fn();

      await expect(write(contentAs({ refresh }), id)).rejects.toThrow(NotOwnerError);

      expect(await asOwner().listProjects()).toEqual(before);
      expect(refresh).not.toHaveBeenCalled();
    });

    it("can read Drafts: it is refused", async () => {
      const { id } = await created();

      await expect(contentAs().listProjects()).rejects.toThrow(NotOwnerError);
      await expect(contentAs().getProject(id)).rejects.toThrow(NotOwnerError);
      await expect(contentAs().getProjectBySlug("hair-salon")).rejects.toThrow(NotOwnerError);
    });
  });

  it.each(writes)("can %s, and it refreshes the public Projects pages once", async (_, write) => {
    const { id } = await created();
    await asOwner().publishProject(id);
    const refresh = vi.fn();

    await write(asOwner({ refresh }), id);

    expect(refresh).toHaveBeenCalledExactlyOnceWith(contentTags.projects);
  });

  it("refreshes nothing when a create or update is refused for invalid fields", async () => {
    const { id } = await created();
    const refresh = vi.fn();

    await asOwner({ refresh }).createProject(input({ title: "" }));
    await asOwner({ refresh }).updateProject(id, input({ year: 3000 }));

    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("publishing and unpublishing", () => {
  it("shows a Published Project to Visitors, in the list and by its slug", async () => {
    const { id, slug } = await created({ title: "Hair Salon" });

    await asOwner().publishProject(id);

    expect(await asVisitor().listPublishedProjects()).toMatchObject([{ slug: "hair-salon", title: "Hair Salon" }]);
    expect(await asVisitor().getPublishedProject(slug)).toMatchObject({
      title: "Hair Salon",
      summary: "Online booking for salons.",
      role: "Solo developer",
      year: 2026,
      stack: ["Next.js", "Postgres"],
      liveUrl: "https://salon.example.com",
      sourceUrl: null,
      body: "## The problem\n\nPhone bookings.",
      status: "published",
    });
  });

  it("hides an unpublished Project from Visitors again", async () => {
    const { id, slug } = await created();
    await asOwner().publishProject(id);

    await asOwner().unpublishProject(id);

    expect(await asVisitor().listPublishedProjects()).toEqual([]);
    expect(await asVisitor().getPublishedProject(slug)).toBeNull();
  });

  it("lists Published Projects in the order they were created, leaving Drafts out", async () => {
    const first = await created({ title: "Hair Salon" });
    await created({ title: "Octa site" });
    const third = await created({ title: "Chess Analyzer" });
    await asOwner().publishProject(third.id);
    await asOwner().publishProject(first.id);

    const titles = (await asVisitor().listPublishedProjects()).map((p) => p.title);

    expect(titles).toEqual(["Hair Salon", "Chess Analyzer"]);
  });

  it("fails for a Project that does not exist", async () => {
    await expect(asOwner().publishProject(999)).rejects.toThrow(ProjectNotFoundError);
    await expect(asOwner().unpublishProject(999)).rejects.toThrow(ProjectNotFoundError);
  });
});

describe("featuring a Project", () => {
  it("shows a Featured Published Project to Visitors among the Featured", async () => {
    const { id } = await created({ title: "Hair Salon" });
    await created({ title: "Octa site" }).then(({ id }) => asOwner().publishProject(id));
    await asOwner().publishProject(id);

    expect(await asOwner().featureProject(id)).toEqual({ ok: true });

    expect((await asVisitor().listFeaturedProjects()).map((p) => p.title)).toEqual(["Hair Salon"]);
    expect(await asOwner().getProject(id)).toMatchObject({ featured: true });
  });

  it("refuses a Draft, changing and refreshing nothing", async () => {
    const { id } = await created();
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).featureProject(id)).toEqual({ ok: false, error: expect.stringMatching(/Published/) });

    expect(await asOwner().getProject(id)).toMatchObject({ featured: false });
    expect(await asVisitor().listFeaturedProjects()).toEqual([]);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("is cleared by unpublishing, and stays cleared when published again", async () => {
    const { id } = await created();
    await asOwner().publishProject(id);
    await asOwner().featureProject(id);

    await asOwner().unpublishProject(id);

    expect(await asVisitor().listFeaturedProjects()).toEqual([]);
    expect(await asOwner().getProject(id)).toMatchObject({ featured: false });

    await asOwner().publishProject(id);
    expect(await asVisitor().listFeaturedProjects()).toEqual([]);
  });

  it("can be undone, leaving the Project Published", async () => {
    const { id, slug } = await created();
    await asOwner().publishProject(id);
    await asOwner().featureProject(id);

    await asOwner().unfeatureProject(id);

    expect(await asVisitor().listFeaturedProjects()).toEqual([]);
    expect(await asVisitor().getPublishedProject(slug)).toMatchObject({ featured: false });
  });

  it("lists the Featured in the Owner's order, not the order they were Featured", async () => {
    const ids = await published("Hair Salon", "Octa site", "Chess Analyzer");
    await asOwner().featureProject(ids[2]);
    await asOwner().featureProject(ids[0]);

    expect((await asVisitor().listFeaturedProjects()).map((p) => p.title)).toEqual(["Hair Salon", "Chess Analyzer"]);
  });

  it("fails for a Project that does not exist", async () => {
    await expect(asOwner().featureProject(999)).rejects.toThrow(ProjectNotFoundError);
    await expect(asOwner().unfeatureProject(999)).rejects.toThrow(ProjectNotFoundError);
  });
});

/** Creates and publishes Projects with these titles, in order, handing back their ids. */
async function published(...titles: string[]) {
  const ids: number[] = [];
  for (const title of titles) {
    const { id } = await created({ title });
    await asOwner().publishProject(id);
    ids.push(id);
  }
  return ids;
}

const titlesOf = (projects: { title: string }[]) => projects.map((p) => p.title);

describe("reordering Projects", () => {
  it("puts every Project in the given order, for the Owner and for Visitors", async () => {
    const [salon, octa, chess] = await published("Hair Salon", "Octa site", "Chess Analyzer");
    const { id: draft } = await created({ title: "Draft work" });
    await asOwner().featureProject(salon);
    await asOwner().featureProject(chess);

    expect(await asOwner().reorderProjects([chess, draft, octa, salon])).toEqual({ ok: true });

    expect(titlesOf(await asOwner().listProjects())).toEqual(["Chess Analyzer", "Draft work", "Octa site", "Hair Salon"]);
    expect(titlesOf(await asVisitor().listPublishedProjects())).toEqual(["Chess Analyzer", "Octa site", "Hair Salon"]);
    expect(titlesOf(await asVisitor().listFeaturedProjects())).toEqual(["Chess Analyzer", "Hair Salon"]);
  });

  it("puts a new Project after the reordered ones", async () => {
    const [salon, octa] = await published("Hair Salon", "Octa site");
    await asOwner().reorderProjects([octa, salon]);

    await created({ title: "Chess Analyzer" });

    expect(titlesOf(await asOwner().listProjects())).toEqual(["Octa site", "Hair Salon", "Chess Analyzer"]);
  });

  it.each([
    ["leaves a Project out", ([a, b]: number[]) => [b, a]],
    ["names a Project twice", ([a, b, c]: number[]) => [c, b, a, a]],
    ["repeats one in place of another", ([a, b]: number[]) => [b, a, a]],
    ["names a Project that does not exist", ([a, b, c]: number[]) => [c, b, a, 999]],
    ["is empty", () => []],
  ])("is refused when the list %s, changing and refreshing nothing", async (_, order) => {
    const ids = await published("Hair Salon", "Octa site", "Chess Analyzer");
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).reorderProjects(order(ids))).toEqual({ ok: false, error: expect.any(String) });

    expect(titlesOf(await asOwner().listProjects())).toEqual(["Hair Salon", "Octa site", "Chess Analyzer"]);
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("the next project after a Case Study", () => {
  it("is the next Published Project in the Owner's order, skipping Drafts", async () => {
    const [salon] = await published("Hair Salon");
    const { id: draft } = await created({ title: "Draft work" });
    const [chess, octa] = await published("Chess Analyzer", "Octa site");
    await asOwner().reorderProjects([salon, draft, octa, chess]);

    expect(await asVisitor().getNextPublishedProject("hair-salon")).toMatchObject({ title: "Octa site" });
    expect(await asVisitor().getNextPublishedProject("octa-site")).toMatchObject({ title: "Chess Analyzer" });
  });

  it("wraps from the last Published Project to the first", async () => {
    await published("Hair Salon", "Octa site");
    await created({ title: "Draft work" });

    expect(await asVisitor().getNextPublishedProject("octa-site")).toMatchObject({ title: "Hair Salon" });
  });

  it("is none when the Project is the only Published one", async () => {
    await published("Hair Salon");
    await created({ title: "Draft work" });

    expect(await asVisitor().getNextPublishedProject("hair-salon")).toBeNull();
  });

  it("is none for a Draft or an unknown slug", async () => {
    await published("Hair Salon", "Octa site");
    await created({ title: "Draft work" });

    expect(await asVisitor().getNextPublishedProject("draft-work")).toBeNull();
    expect(await asVisitor().getNextPublishedProject("nothing-here")).toBeNull();
  });

  describe("in a Draft's preview", () => {
    it("is the Published Project the Draft will lead to once Published, in the Owner's order", async () => {
      const [salon] = await published("Hair Salon");
      const { id: draft } = await created({ title: "Draft work" });
      const [chess, octa] = await published("Chess Analyzer", "Octa site");
      await asOwner().reorderProjects([salon, draft, octa, chess]);

      expect(await asOwner().getNextPublishedProjectForPreview("draft-work")).toMatchObject({ title: "Octa site" });
    });

    it("wraps to the first Published Project, and is none when no other is Published", async () => {
      await published("Hair Salon");
      await created({ title: "Draft work" });

      expect(await asOwner().getNextPublishedProjectForPreview("draft-work")).toMatchObject({ title: "Hair Salon" });
      expect(await asOwner().getNextPublishedProjectForPreview("hair-salon")).toBeNull();
      expect(await asOwner().getNextPublishedProjectForPreview("nothing-here")).toBeNull();
    });

    it.each(sessionsThatAreNotTheOwner)("is refused for %s", async (_, contentAs) => {
      await published("Hair Salon");
      await created({ title: "Draft work" });

      await expect(contentAs().getNextPublishedProjectForPreview("draft-work")).rejects.toThrow(NotOwnerError);
    });
  });
});

/** Creates and Publishes a Project built with this stack, handing back its id. */
async function publishedWith(title: string, stack: string[]) {
  const { id } = await created({ title, stack });
  await asOwner().publishProject(id);
  return id;
}

describe("the technologies Visitors can filter by", () => {
  it("are every technology Published Projects use, each once, in alphabetical order", async () => {
    await publishedWith("Hair Salon", ["Next.js", "Postgres"]);
    await publishedWith("Chess Analyzer", ["React", "Next.js", "drizzle"]);

    expect(await asVisitor().listPublishedTechnologies()).toEqual(["drizzle", "Next.js", "Postgres", "React"]);
  });

  it("never include one only a Draft uses", async () => {
    await publishedWith("Hair Salon", ["Next.js"]);
    await created({ title: "Draft work", stack: ["Next.js", "Svelte"] });

    expect(await asVisitor().listPublishedTechnologies()).toEqual(["Next.js"]);
  });
});

describe("Published Projects filtered by a technology", () => {
  it("are only those whose stack has it, in the Owner's order", async () => {
    const salon = await publishedWith("Hair Salon", ["Next.js", "Postgres"]);
    const chess = await publishedWith("Chess Analyzer", ["React"]);
    const octa = await publishedWith("Octa site", ["Next.js"]);
    await asOwner().reorderProjects([octa, chess, salon]);

    const titles = (await asVisitor().listPublishedProjects({ technology: "Next.js" })).map((p) => p.title);

    expect(titles).toEqual(["Octa site", "Hair Salon"]);
  });

  it("never include a Draft that uses it", async () => {
    await publishedWith("Hair Salon", ["Next.js"]);
    await created({ title: "Draft work", stack: ["Next.js"] });

    const titles = (await asVisitor().listPublishedProjects({ technology: "Next.js" })).map((p) => p.title);

    expect(titles).toEqual(["Hair Salon"]);
  });

  it("are none for a technology no Published Project uses", async () => {
    await publishedWith("Hair Salon", ["Next.js"]);

    expect(await asVisitor().listPublishedProjects({ technology: "Svelte" })).toEqual([]);
  });
});

describe("the seed", () => {
  it("adds Hair-Salon, octa-site and Chess-Analyzer as Drafts, once", async () => {
    await seedContent(testDb);
    await seedContent(testDb);

    const projects = await asOwner().listProjects();
    expect(projects.map(({ slug, status }) => ({ slug, status }))).toEqual([
      { slug: "hair-salon", status: "draft" },
      { slug: "octa-site", status: "draft" },
      { slug: "chess-analyzer", status: "draft" },
    ]);
    expect(await asVisitor().listPublishedProjects()).toEqual([]);
  });
});
