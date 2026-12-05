import { describe, expect, it, vi } from "vitest";
import { testDb } from "@/db/testing";
import { seedContent } from "./seed";
import { contentTags, NotOwnerError, type ProfileUpdate } from "./content";
import { asOtherAccount, asOwner, asVisitor } from "./test-content";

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

const update: ProfileUpdate = {
  name: "Peshang Pshtiwan",
  role: "Product engineer",
  bio: "I build things for the web.",
  heroText: "Fast, polished web products.",
  email: "me@example.com",
  whatsappNumber: "+9647500000000",
  socialLinks: [
    { label: "GitHub", url: "https://github.com/peshang72" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/example" },
  ],
  accentColour: "#4FD1C5",
};

describe("update the Profile", () => {
  it("saves every field when the Owner asks, and Visitors see the change", async () => {
    await seedContent(testDb);

    const result = await asOwner().updateProfile(update);

    expect(result).toEqual({ ok: true });
    expect(await asVisitor().getProfile()).toMatchObject(update);
  });

  it.each([
    ["a Visitor, with no session", asVisitor],
    ["any GitHub account but the Owner's", asOtherAccount],
  ])("is refused for %s, and the Profile is unchanged", async (_, contentAs) => {
    await seedContent(testDb);
    const before = await asVisitor().getProfile();

    await expect(contentAs().updateProfile(update)).rejects.toThrow(NotOwnerError);

    expect(await asVisitor().getProfile()).toEqual(before);
  });

  it("refreshes the public pages that show the Profile, only once it is saved", async () => {
    await seedContent(testDb);
    const refresh = vi.fn();

    await asOtherAccount({ refresh }).updateProfile(update).catch(() => {});
    expect(refresh).not.toHaveBeenCalled();

    await asOwner({ refresh }).updateProfile(update);
    expect(refresh).toHaveBeenCalledExactlyOnceWith(contentTags.profile);
  });

  it("explains every invalid field, and saves and refreshes nothing", async () => {
    await seedContent(testDb);
    const before = await asVisitor().getProfile();
    const refresh = vi.fn();

    const result = await asOwner({ refresh }).updateProfile({
      ...update,
      name: "  ",
      email: "not-an-email",
      whatsappNumber: "call me",
      socialLinks: [
        { label: "GitHub", url: "https://github.com/peshang72" },
        { label: "", url: "javascript:alert(1)" },
      ],
      accentColour: "violet",
    });

    expect(result).toEqual({
      ok: false,
      errors: {
        name: expect.any(String),
        email: expect.any(String),
        whatsappNumber: expect.any(String),
        socialLinks: expect.any(String),
        accentColour: expect.any(String),
      },
    });
    expect(await asVisitor().getProfile()).toEqual(before);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("fails, refreshing nothing, before a Profile has been seeded", async () => {
    const refresh = vi.fn();

    await expect(asOwner({ refresh }).updateProfile(update)).rejects.toThrow(/no Profile/);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("trims text, and saves a blank WhatsApp number as none", async () => {
    await seedContent(testDb);

    await asOwner().updateProfile({ ...update, name: "  Peshang  ", whatsappNumber: " " });

    expect(await asVisitor().getProfile()).toMatchObject({ name: "Peshang", whatsappNumber: null });
  });
});

describe("replace the Profile photo or CV", () => {
  const photo = "https://store.public.blob.vercel-storage.com/profile/photo-a1.png";
  const newPhoto = "https://store.public.blob.vercel-storage.com/profile/photo-b2.png";
  const cv = "https://store.public.blob.vercel-storage.com/profile/cv-a1.pdf";

  it("saves the Owner's first photo and CV, and Visitors see them", async () => {
    await seedContent(testDb);

    expect(await asOwner().replaceProfileFile("photo", photo)).toEqual({ replaced: null });
    expect(await asOwner().replaceProfileFile("cv", cv)).toEqual({ replaced: null });

    expect(await asVisitor().getProfile()).toMatchObject({ photoUrl: photo, cvUrl: cv });
  });

  it("replaces the photo, handing back the one it replaced, and leaves the CV alone", async () => {
    await seedContent(testDb);
    await asOwner().replaceProfileFile("photo", photo);
    await asOwner().replaceProfileFile("cv", cv);

    expect(await asOwner().replaceProfileFile("photo", newPhoto)).toEqual({ replaced: photo });

    expect(await asVisitor().getProfile()).toMatchObject({ photoUrl: newPhoto, cvUrl: cv });
  });

  it.each([
    ["a Visitor, with no session", asVisitor],
    ["any GitHub account but the Owner's", asOtherAccount],
  ])("is refused for %s, and the Profile is unchanged", async (_, contentAs) => {
    await seedContent(testDb);

    await expect(contentAs().replaceProfileFile("photo", photo)).rejects.toThrow(NotOwnerError);

    expect(await asVisitor().getProfile()).toMatchObject({ photoUrl: null });
  });

  it("refreshes the public pages that show the Profile, only once it is saved", async () => {
    await seedContent(testDb);
    const refresh = vi.fn();

    await asOtherAccount({ refresh }).replaceProfileFile("cv", cv).catch(() => {});
    expect(refresh).not.toHaveBeenCalled();

    await asOwner({ refresh }).replaceProfileFile("cv", cv);
    expect(refresh).toHaveBeenCalledExactlyOnceWith(contentTags.profile);
  });

  it("fails, refreshing nothing, before a Profile has been seeded", async () => {
    const refresh = vi.fn();

    await expect(asOwner({ refresh }).replaceProfileFile("photo", photo)).rejects.toThrow(/no Profile/);
    expect(refresh).not.toHaveBeenCalled();
  });
});
