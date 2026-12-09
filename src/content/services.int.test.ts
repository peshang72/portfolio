import { describe, expect, it, vi } from "vitest";
import { contentTags, NotOwnerError, ServiceNotFoundError, type Content, type ServiceInput } from "./content";
import { asOtherAccount, asOwner, asVisitor } from "./test-content";

/** A complete Service as the Owner fills in the form; tests override what they are about. */
const input = (overrides: Partial<ServiceInput> = {}): ServiceInput => ({
  title: "Web apps",
  description: "Full-stack web apps, from first sketch to production.",
  icon: "code",
  ...overrides,
});

/** Creates a Service as the Owner and hands back its id, failing the test if it was refused. */
async function created(overrides: Partial<ServiceInput> = {}) {
  const result = await asOwner().createService(input(overrides));
  if (!result.ok) throw new Error(`Expected the Service to be created: ${JSON.stringify(result.errors)}`);
  return result.id;
}

describe("creating a Service", () => {
  it("shows it to Visitors with every field", async () => {
    const id = await created();

    expect(await asVisitor().listServices()).toEqual([
      { id, title: "Web apps", description: "Full-stack web apps, from first sketch to production.", icon: "code" },
    ]);
  });

  it("with no icon is read back with none", async () => {
    await created({ icon: null });

    expect(await asVisitor().listServices()).toMatchObject([{ icon: null }]);
  });
});

const titlesOf = (services: { title: string }[]) => services.map((s) => s.title);

describe("the Owner's input", () => {
  it("is trimmed", async () => {
    const id = await created({ title: "  Web apps ", description: " Fast ones. \n" });

    expect(await asOwner().getService(id)).toMatchObject({ title: "Web apps", description: "Fast ones." });
  });

  it("explains every invalid field, and saves and refreshes nothing", async () => {
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).createService(input({ title: " ", icon: "unicorn" as never }))).toEqual({
      ok: false,
      errors: { title: expect.any(String), icon: expect.any(String) },
    });
    expect(await asVisitor().listServices()).toEqual([]);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("can leave the description blank", async () => {
    await created({ description: "" });

    expect(await asVisitor().listServices()).toMatchObject([{ description: "" }]);
  });
});

describe("updating a Service", () => {
  it("saves every field, and the Owner reads it back by id", async () => {
    const id = await created();
    const changed = input({ title: "Consulting", description: "Architecture reviews.", icon: null });

    expect(await asOwner().updateService(id, changed)).toEqual({ ok: true });

    expect(await asOwner().getService(id)).toEqual({ id, ...changed });
    expect(await asVisitor().listServices()).toEqual([{ id, ...changed }]);
  });

  it("is checked, keeping the Service as it was and refreshing nothing", async () => {
    const id = await created({ title: "Web apps" });
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).updateService(id, input({ title: "" }))).toEqual({
      ok: false,
      errors: { title: expect.any(String) },
    });

    expect(await asOwner().getService(id)).toMatchObject({ title: "Web apps" });
    expect(refresh).not.toHaveBeenCalled();
  });

  it("fails for a Service that does not exist", async () => {
    await expect(asOwner().updateService(999, input())).rejects.toThrow(ServiceNotFoundError);
    expect(await asOwner().getService(999)).toBeNull();
  });
});

/** Creates Services with these titles, in order, handing back their ids. */
async function createdTitled(...titles: string[]) {
  const ids: number[] = [];
  for (const title of titles) ids.push(await created({ title }));
  return ids;
}

describe("reordering Services", () => {
  it("lists Services in the order they were created until the Owner reorders them", async () => {
    await createdTitled("Web apps", "Mobile apps", "Consulting");

    expect(titlesOf(await asVisitor().listServices())).toEqual(["Web apps", "Mobile apps", "Consulting"]);
  });

  it("puts every Service in the given order, for Visitors too", async () => {
    const [web, mobile, consulting] = await createdTitled("Web apps", "Mobile apps", "Consulting");

    expect(await asOwner().reorderServices([consulting, web, mobile])).toEqual({ ok: true });

    expect(titlesOf(await asVisitor().listServices())).toEqual(["Consulting", "Web apps", "Mobile apps"]);
  });

  it("puts a new Service after the reordered ones", async () => {
    const [web, mobile] = await createdTitled("Web apps", "Mobile apps");
    await asOwner().reorderServices([mobile, web]);

    await created({ title: "Consulting" });

    expect(titlesOf(await asVisitor().listServices())).toEqual(["Mobile apps", "Web apps", "Consulting"]);
  });

  it("is refused when the list names a Service that does not exist, changing and refreshing nothing", async () => {
    const [web, mobile] = await createdTitled("Web apps", "Mobile apps");
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).reorderServices([mobile, web, 999])).toEqual({ ok: false, error: expect.any(String) });

    expect(titlesOf(await asVisitor().listServices())).toEqual(["Web apps", "Mobile apps"]);
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("deleting a Service", () => {
  it("removes it for the Owner and for Visitors, leaving the rest", async () => {
    const [web] = await createdTitled("Web apps", "Mobile apps");

    await asOwner().deleteService(web);

    expect(await asOwner().getService(web)).toBeNull();
    expect(titlesOf(await asVisitor().listServices())).toEqual(["Mobile apps"]);
  });

  it("fails for a Service that does not exist", async () => {
    await expect(asOwner().deleteService(999)).rejects.toThrow(ServiceNotFoundError);
  });
});

const sessionsThatAreNotTheOwner = [
  ["a Visitor, with no session", asVisitor],
  ["any GitHub account but the Owner's", asOtherAccount],
] as const;

describe("only the Owner", () => {
  /** Every write, run against an existing Service. */
  const writes: [string, (content: Content, id: number) => Promise<unknown>][] = [
    ["create a Service", (content) => content.createService(input({ title: "Another" }))],
    ["update a Service", (content, id) => content.updateService(id, input({ title: "Changed" }))],
    ["delete a Service", (content, id) => content.deleteService(id)],
    ["reorder the Services", (content, id) => content.reorderServices([id])],
  ];

  describe.each(sessionsThatAreNotTheOwner)("for %s", (_, contentAs) => {
    it.each(writes)("can %s: it is refused, changing and refreshing nothing", async (_, write) => {
      const id = await created();
      const before = await asVisitor().listServices();
      const refresh = vi.fn();

      await expect(write(contentAs({ refresh }), id)).rejects.toThrow(NotOwnerError);

      expect(await asVisitor().listServices()).toEqual(before);
      expect(refresh).not.toHaveBeenCalled();
    });

    it("can read one Service to edit it: it is refused", async () => {
      const id = await created();

      await expect(contentAs().getService(id)).rejects.toThrow(NotOwnerError);
    });
  });

  it.each(writes)("can %s, and it refreshes the home page's Services once", async (_, write) => {
    const id = await created();
    const refresh = vi.fn();

    await write(asOwner({ refresh }), id);

    expect(refresh).toHaveBeenCalledExactlyOnceWith(contentTags.services);
  });
});
