import { describe, expect, it, vi } from "vitest";
import { contentTags, NotOwnerError, SkillNotFoundError, type Content, type SkillGroup, type SkillInput } from "./content";
import { asOtherAccount, asOwner, asVisitor } from "./test-content";

/** A complete Skill as the Owner fills in the form; tests override what they are about. */
const input = (overrides: Partial<SkillInput> = {}): SkillInput => ({ name: "React", group: "Frontend", ...overrides });

/** Creates a Skill as the Owner and hands back its id, failing the test if it was refused. */
async function created(overrides: Partial<SkillInput> = {}) {
  const result = await asOwner().createSkill(input(overrides));
  if (!result.ok) throw new Error(`Expected the Skill to be created: ${JSON.stringify(result.errors)}`);
  return result.id;
}

describe("creating a Skill", () => {
  it("shows it to Visitors in its group", async () => {
    const id = await created();

    expect(await asVisitor().listSkillGroups()).toEqual([{ group: "Frontend", skills: [{ id, name: "React", group: "Frontend" }] }]);
  });
});

/** The groups as Visitors see them: each group's name and its Skills' names. */
const namesByGroup = (groups: SkillGroup[]) => groups.map(({ group, skills }) => [group, skills.map((s) => s.name)]);

describe("grouping Skills", () => {
  it("shows each group's Skills together, groups in the order of their first Skill", async () => {
    await created({ name: "React", group: "Frontend" });
    await created({ name: "Postgres", group: "Backend" });
    await created({ name: "Tailwind CSS", group: "Frontend" });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([
      ["Frontend", ["React", "Tailwind CSS"]],
      ["Backend", ["Postgres"]],
    ]);
  });

  it("shows nothing before the first Skill", async () => {
    expect(await asVisitor().listSkillGroups()).toEqual([]);
  });

  it("joins an existing group whatever its case, keeping the group's spelling", async () => {
    await created({ name: "React", group: "Frontend" });
    await created({ name: "Next.js", group: "frontend" });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["React", "Next.js"]]]);
  });

  it("joins an existing group whatever its case on update too", async () => {
    await created({ name: "React", group: "Frontend" });
    const postgres = await created({ name: "Postgres", group: "Backend" });

    await asOwner().updateSkill(postgres, { name: "Postgres", group: "FRONTEND" });

    expect(await asOwner().getSkill(postgres)).toMatchObject({ group: "Frontend" });
  });

  it("keeps a Skill's own new spelling when it is the group's only Skill", async () => {
    const react = await created({ name: "React", group: "frontend" });

    await asOwner().updateSkill(react, { name: "React", group: "Frontend" });

    expect(await asOwner().getSkill(react)).toMatchObject({ group: "Frontend" });
  });
});

describe("the Owner's input", () => {
  it("is trimmed", async () => {
    await created({ name: "  React ", group: " Frontend\n" });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["React"]]]);
  });

  it("explains every invalid field, and saves and refreshes nothing", async () => {
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).createSkill(input({ name: " ", group: "" }))).toEqual({
      ok: false,
      errors: { name: expect.any(String), group: expect.any(String) },
    });
    expect(await asVisitor().listSkillGroups()).toEqual([]);
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("updating a Skill", () => {
  it("saves every field, and the Owner reads it back by id", async () => {
    const id = await created({ name: "React", group: "Frontend" });

    expect(await asOwner().updateSkill(id, { name: "Postgres", group: "Backend" })).toEqual({ ok: true });

    expect(await asOwner().getSkill(id)).toEqual({ id, name: "Postgres", group: "Backend" });
  });

  it("moves it to another group, keeping its place in the Owner's order", async () => {
    await created({ name: "React", group: "Frontend" });
    const node = await created({ name: "Node.js", group: "Frontend" });
    await created({ name: "Postgres", group: "Backend" });

    await asOwner().updateSkill(node, { name: "Node.js", group: "Backend" });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([
      ["Frontend", ["React"]],
      ["Backend", ["Node.js", "Postgres"]],
    ]);
  });

  it("is checked, keeping the Skill as it was and refreshing nothing", async () => {
    const id = await created({ name: "React" });
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).updateSkill(id, input({ name: "" }))).toEqual({
      ok: false,
      errors: { name: expect.any(String) },
    });

    expect(await asOwner().getSkill(id)).toMatchObject({ name: "React" });
    expect(refresh).not.toHaveBeenCalled();
  });

  it("fails for a Skill that does not exist", async () => {
    await expect(asOwner().updateSkill(999, input())).rejects.toThrow(SkillNotFoundError);
    expect(await asOwner().getSkill(999)).toBeNull();
  });
});

/** Creates Skills with these names, in order and in one group, handing back their ids. */
async function createdNamed(...names: string[]) {
  const ids: number[] = [];
  for (const name of names) ids.push(await created({ name }));
  return ids;
}

describe("reordering Skills", () => {
  it("puts every Skill in the given order, for Visitors too", async () => {
    const [react, next, tailwind] = await createdNamed("React", "Next.js", "Tailwind CSS");

    expect(await asOwner().reorderSkills([tailwind, react, next])).toEqual({ ok: true });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["Tailwind CSS", "React", "Next.js"]]]);
  });

  it("puts the groups in order too: a group goes where its first Skill is", async () => {
    const react = await created({ name: "React", group: "Frontend" });
    const postgres = await created({ name: "Postgres", group: "Backend" });

    await asOwner().reorderSkills([postgres, react]);

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([
      ["Backend", ["Postgres"]],
      ["Frontend", ["React"]],
    ]);
  });

  it("puts a new Skill last in its group", async () => {
    const [react, next] = await createdNamed("React", "Next.js");
    await asOwner().reorderSkills([next, react]);

    await created({ name: "Tailwind CSS" });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["Next.js", "React", "Tailwind CSS"]]]);
  });

  it("is refused when the list leaves a Skill out, changing and refreshing nothing", async () => {
    const [react, next] = await createdNamed("React", "Next.js", "Tailwind CSS");
    const refresh = vi.fn();

    expect(await asOwner({ refresh }).reorderSkills([next, react])).toEqual({ ok: false, error: expect.any(String) });

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["React", "Next.js", "Tailwind CSS"]]]);
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("deleting a Skill", () => {
  it("removes it for the Owner and for Visitors, leaving the rest", async () => {
    const [react] = await createdNamed("React", "Next.js");

    await asOwner().deleteSkill(react);

    expect(await asOwner().getSkill(react)).toBeNull();
    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["Next.js"]]]);
  });

  it("removes its group with its last Skill", async () => {
    const postgres = await created({ name: "Postgres", group: "Backend" });
    await created({ name: "React", group: "Frontend" });

    await asOwner().deleteSkill(postgres);

    expect(namesByGroup(await asVisitor().listSkillGroups())).toEqual([["Frontend", ["React"]]]);
  });

  it("fails for a Skill that does not exist", async () => {
    await expect(asOwner().deleteSkill(999)).rejects.toThrow(SkillNotFoundError);
  });
});

const sessionsThatAreNotTheOwner = [
  ["a Visitor, with no session", asVisitor],
  ["any GitHub account but the Owner's", asOtherAccount],
] as const;

describe("only the Owner", () => {
  /** Every write, run against an existing Skill. */
  const writes: [string, (content: Content, id: number) => Promise<unknown>][] = [
    ["create a Skill", (content) => content.createSkill(input({ name: "Another" }))],
    ["update a Skill", (content, id) => content.updateSkill(id, input({ name: "Changed" }))],
    ["delete a Skill", (content, id) => content.deleteSkill(id)],
    ["reorder the Skills", (content, id) => content.reorderSkills([id])],
  ];

  describe.each(sessionsThatAreNotTheOwner)("for %s", (_, contentAs) => {
    it.each(writes)("can %s: it is refused, changing and refreshing nothing", async (_, write) => {
      const id = await created();
      const before = await asVisitor().listSkillGroups();
      const refresh = vi.fn();

      await expect(write(contentAs({ refresh }), id)).rejects.toThrow(NotOwnerError);

      expect(await asVisitor().listSkillGroups()).toEqual(before);
      expect(refresh).not.toHaveBeenCalled();
    });

    it("can read one Skill to edit it: it is refused", async () => {
      const id = await created();

      await expect(contentAs().getSkill(id)).rejects.toThrow(NotOwnerError);
    });
  });

  it.each(writes)("can %s, and it refreshes the home page's Skills once", async (_, write) => {
    const id = await created();
    const refresh = vi.fn();

    await write(asOwner({ refresh }), id);

    expect(refresh).toHaveBeenCalledExactlyOnceWith(contentTags.skills);
  });
});
