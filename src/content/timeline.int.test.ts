import { describe, expect, it, vi } from "vitest";
import { contentTags, NotOwnerError, TimelineEntryNotFoundError, type Content, type TimelineEntryInput } from "./content";
import { asOtherAccount, asOwner, asVisitor } from "./test-content";

/** A complete Timeline Entry as the Owner fills in the form; tests override what they are about. */
const input = (overrides: Partial<TimelineEntryInput> = {}): TimelineEntryInput => ({
  kind: "experience",
  title: "Full-stack developer",
  organisation: "Octa",
  startMonth: "2024-03",
  endMonth: "2025-06",
  description: "Built the company site in three languages.",
  ...overrides,
});

/** Creates a Timeline Entry as the Owner and hands back its id, failing the test if it was refused. */
async function created(overrides: Partial<TimelineEntryInput> = {}) {
  const result = await asOwner().createTimelineEntry(input(overrides));
  if (!result.ok) throw new Error(`Expected the Timeline Entry to be created: ${JSON.stringify(result.errors)}`);
  return result.id;
}

const organisationsOf = (entries: { organisation: string }[]) => entries.map((entry) => entry.organisation);

describe("creating a Timeline Entry", () => {
  it("shows it to Visitors with every field", async () => {
    const id = await created();

    expect(await asVisitor().listTimelineEntries()).toEqual([
      {
        id,
        kind: "experience",
        title: "Full-stack developer",
        organisation: "Octa",
        startMonth: "2024-03",
        endMonth: "2025-06",
        description: "Built the company site in three languages.",
      },
    ]);
  });

  it("with no end month is current, and is read back with none", async () => {
    await created({ endMonth: null });

    expect(await asVisitor().listTimelineEntries()).toMatchObject([{ endMonth: null }]);
  });
});

describe("the Owner's input", () => {
  it("is trimmed, and a blank end month is current", async () => {
    const id = await created({ title: "  Developer  ", organisation: " Octa ", endMonth: " ", description: " Hi. \n" });

    expect(await asOwner().getTimelineEntry(id)).toMatchObject({
      title: "Developer",
      organisation: "Octa",
      endMonth: null,
      description: "Hi.",
    });
  });

  it("explains every invalid field, and saves and refreshes nothing", async () => {
    const refresh = vi.fn();

    const result = await asOwner({ refresh }).createTimelineEntry(
      input({ kind: "hobby" as never, title: " ", organisation: "", startMonth: "March 2024", endMonth: "2024-13" }),
    );

    expect(result).toEqual({
      ok: false,
      errors: {
        kind: expect.any(String),
        title: expect.any(String),
        organisation: expect.any(String),
        startMonth: expect.any(String),
        endMonth: expect.any(String),
      },
    });
    expect(await asVisitor().listTimelineEntries()).toEqual([]);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("is refused when it ends before it starts", async () => {
    expect(await asOwner().createTimelineEntry(input({ startMonth: "2024-03", endMonth: "2023-12" }))).toEqual({
      ok: false,
      errors: { endMonth: expect.stringMatching(/start/) },
    });
  });

  it("can end in the month it starts", async () => {
    await created({ startMonth: "2024-03", endMonth: "2024-03" });
  });

  it("is checked on update too, keeping the entry as it was", async () => {
    const id = await created({ title: "Developer" });
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).updateTimelineEntry(id, input({ title: "" }))).toEqual({
      ok: false,
      errors: { title: expect.any(String) },
    });

    expect(await asOwner().getTimelineEntry(id)).toMatchObject({ title: "Developer" });
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("updating a Timeline Entry", () => {
  it("saves every field, and the Owner reads it back by id", async () => {
    const id = await created();
    const changed = input({
      kind: "education",
      title: "BSc Computer Science",
      organisation: "University of Sulaimani",
      startMonth: "2018-09",
      endMonth: null,
      description: "",
    });

    expect(await asOwner().updateTimelineEntry(id, changed)).toEqual({ ok: true });

    expect(await asOwner().getTimelineEntry(id)).toEqual({ id, ...changed });
    expect(await asVisitor().listTimelineEntries()).toEqual([{ id, ...changed }]);
  });

  it("fails for a Timeline Entry that does not exist", async () => {
    await expect(asOwner().updateTimelineEntry(999, input())).rejects.toThrow(TimelineEntryNotFoundError);
    expect(await asOwner().getTimelineEntry(999)).toBeNull();
  });
});

/** Creates Timeline Entries at these organisations, in order, handing back their ids. */
async function createdAt(...organisations: string[]) {
  const ids: number[] = [];
  for (const organisation of organisations) ids.push(await created({ organisation }));
  return ids;
}

describe("reordering the Timeline", () => {
  it("lists entries in the order they were created until the Owner reorders them", async () => {
    await createdAt("Octa", "Freelance", "University");

    expect(organisationsOf(await asVisitor().listTimelineEntries())).toEqual(["Octa", "Freelance", "University"]);
  });

  it("puts every entry in the given order, for Visitors too", async () => {
    const [octa, freelance, university] = await createdAt("Octa", "Freelance", "University");

    expect(await asOwner().reorderTimelineEntries([university, octa, freelance])).toEqual({ ok: true });

    expect(organisationsOf(await asVisitor().listTimelineEntries())).toEqual(["University", "Octa", "Freelance"]);
  });

  it("puts a new entry after the reordered ones", async () => {
    const [octa, freelance] = await createdAt("Octa", "Freelance");
    await asOwner().reorderTimelineEntries([freelance, octa]);

    await created({ organisation: "University" });

    expect(organisationsOf(await asVisitor().listTimelineEntries())).toEqual(["Freelance", "Octa", "University"]);
  });

  it.each([
    ["leaves an entry out", ([a, b]: number[]) => [b, a]],
    ["names an entry twice", ([a, b, c]: number[]) => [c, b, a, a]],
    ["repeats one in place of another", ([a, b]: number[]) => [b, a, a]],
    ["names an entry that does not exist", ([a, b, c]: number[]) => [c, b, a, 999]],
    ["is empty", () => []],
  ])("is refused when the list %s, changing and refreshing nothing", async (_, order) => {
    const ids = await createdAt("Octa", "Freelance", "University");
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).reorderTimelineEntries(order(ids))).toEqual({ ok: false, error: expect.any(String) });

    expect(organisationsOf(await asVisitor().listTimelineEntries())).toEqual(["Octa", "Freelance", "University"]);
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("deleting a Timeline Entry", () => {
  it("removes it for the Owner and for Visitors, leaving the rest", async () => {
    const octa = await created({ organisation: "Octa" });
    await created({ organisation: "Freelance" });

    await asOwner().deleteTimelineEntry(octa);

    expect(await asOwner().getTimelineEntry(octa)).toBeNull();
    expect(organisationsOf(await asVisitor().listTimelineEntries())).toEqual(["Freelance"]);
  });

  it("fails for a Timeline Entry that does not exist", async () => {
    await expect(asOwner().deleteTimelineEntry(999)).rejects.toThrow(TimelineEntryNotFoundError);
  });
});

const sessionsThatAreNotTheOwner = [
  ["a Visitor, with no session", asVisitor],
  ["any GitHub account but the Owner's", asOtherAccount],
] as const;

describe("only the Owner", () => {
  /** Every write, run against an existing Timeline Entry. */
  const writes: [string, (content: Content, id: number) => Promise<unknown>][] = [
    ["create a Timeline Entry", (content) => content.createTimelineEntry(input({ title: "Another" }))],
    ["update a Timeline Entry", (content, id) => content.updateTimelineEntry(id, input({ title: "Changed" }))],
    ["delete a Timeline Entry", (content, id) => content.deleteTimelineEntry(id)],
    ["reorder the Timeline", (content, id) => content.reorderTimelineEntries([id])],
  ];

  describe.each(sessionsThatAreNotTheOwner)("for %s", (_, contentAs) => {
    it.each(writes)("can %s: it is refused, changing and refreshing nothing", async (_, write) => {
      const id = await created();
      const before = await asVisitor().listTimelineEntries();
      const refresh = vi.fn();

      await expect(write(contentAs({ refresh }), id)).rejects.toThrow(NotOwnerError);

      expect(await asVisitor().listTimelineEntries()).toEqual(before);
      expect(refresh).not.toHaveBeenCalled();
    });

    it("can read one entry to edit it: it is refused", async () => {
      const id = await created();

      await expect(contentAs().getTimelineEntry(id)).rejects.toThrow(NotOwnerError);
    });
  });

  it.each(writes)("can %s, and it refreshes the home page's Timeline once", async (_, write) => {
    const id = await created();
    const refresh = vi.fn();

    await write(asOwner({ refresh }), id);

    expect(refresh).toHaveBeenCalledExactlyOnceWith(contentTags.timeline);
  });
});
