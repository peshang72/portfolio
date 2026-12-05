import { describe, expect, it } from "vitest";
import { profileUpdateFromForm } from "./profile-form-data";

function form(entries: [string, string][]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("reading the Profile form", () => {
  it("reads every field, keeping each social link's label with its URL", () => {
    const update = profileUpdateFromForm(
      form([
        ["name", "Peshang"],
        ["role", "Full-stack developer"],
        ["bio", "Line one\nLine two"],
        ["heroText", "I build things."],
        ["email", "me@example.com"],
        ["whatsappNumber", "+964 750 000 0000"],
        ["socialLinkLabel", "GitHub"],
        ["socialLinkUrl", "https://github.com/peshang72"],
        ["socialLinkLabel", "LinkedIn"],
        ["socialLinkUrl", "https://www.linkedin.com/in/example"],
        ["accentColour", "#8B7CFF"],
      ]),
    );

    expect(update).toEqual({
      name: "Peshang",
      role: "Full-stack developer",
      bio: "Line one\nLine two",
      heroText: "I build things.",
      email: "me@example.com",
      whatsappNumber: "+964 750 000 0000",
      socialLinks: [
        { label: "GitHub", url: "https://github.com/peshang72" },
        { label: "LinkedIn", url: "https://www.linkedin.com/in/example" },
      ],
      accentColour: "#8B7CFF",
    });
  });

  it("drops social link rows left blank, but keeps half-filled ones for validation to catch", () => {
    const update = profileUpdateFromForm(
      form([
        ["socialLinkLabel", " "],
        ["socialLinkUrl", ""],
        ["socialLinkLabel", "GitHub"],
        ["socialLinkUrl", ""],
      ]),
    );

    expect(update.socialLinks).toEqual([{ label: "GitHub", url: "" }]);
  });

  it("reads missing fields as empty, and a blank WhatsApp number as none", () => {
    expect(profileUpdateFromForm(form([["whatsappNumber", "  "]]))).toEqual({
      name: "",
      role: "",
      bio: "",
      heroText: "",
      email: "",
      whatsappNumber: null,
      socialLinks: [],
      accentColour: "",
    });
  });
});
