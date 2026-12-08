import { describe, expect, it } from "vitest";
import { finishUpload, startUpload } from "./body-media";

const url = "https://abc123.public.blob.vercel-storage.com/projects/body-x7Yz.png";

describe("a file dropped into the Case Study body", () => {
  it("is held by a placeholder on its own line where it was dropped, then becomes a Markdown image", () => {
    const body = "## Design\n\nFirst idea.\n\nSecond idea.";
    const at = body.indexOf("Second");

    const started = startUpload(body, at, 1, "home-screen.png");
    expect(started.body).toBe(`## Design\n\nFirst idea.\n\n${started.placeholder}\n\nSecond idea.`);

    expect(finishUpload(started.body, started.placeholder, url)).toBe(
      `## Design\n\nFirst idea.\n\n![home-screen](${url})\n\nSecond idea.`,
    );
  });

  it("splits a paragraph when dropped in the middle of it", () => {
    const { body, placeholder } = startUpload("Before after", 6, 1, "a.png");
    expect(finishUpload(body, placeholder, url)).toBe(`Before\n\n![a](${url})\n\nafter`);
  });

  it("is the whole body when the body is empty", () => {
    const { body, placeholder } = startUpload("", 0, 1, "a.png");
    expect(finishUpload(body, placeholder, url)).toBe(`![a](${url})`);
  });

  it("keeps its place while the Owner goes on typing around it", () => {
    const started = startUpload("Intro", 5, 1, "demo.mp4");
    const typed = `New opening.\n\n${started.body} And more.`;

    expect(finishUpload(typed, started.placeholder, url)).toBe(`New opening.\n\nIntro\n\n![demo](${url}) And more.`);
  });

  it("keeps two uploads apart, whichever finishes first", () => {
    const first = startUpload("", 0, 1, "one.png");
    const second = startUpload(first.body, first.body.length, 2, "one.png");

    const done = finishUpload(second.body, second.placeholder, `${url}?2`);
    expect(finishUpload(done, first.placeholder, `${url}?1`)).toBe(`![one](${url}?1)\n\n![one](${url}?2)`);
  });

  it("is taken out again when its upload fails, with the blank lines it brought", () => {
    const between = startUpload("Intro\n\nOutro", 7, 1, "a.png");
    expect(finishUpload(between.body, between.placeholder, null)).toBe("Intro\n\nOutro");

    const split = startUpload("Before after", 6, 1, "a.png");
    expect(finishUpload(split.body, split.placeholder, null)).toBe("Before\n\nafter");

    const atEnd = startUpload("Intro", 5, 1, "a.png");
    expect(finishUpload(atEnd.body, atEnd.placeholder, null)).toBe("Intro");

    const alone = startUpload("", 0, 1, "a.png");
    expect(finishUpload(alone.body, alone.placeholder, null)).toBe("");
  });

  it("leaves the body alone if the Owner deleted the placeholder meanwhile", () => {
    const { placeholder } = startUpload("Intro", 5, 1, "a.png");
    expect(finishUpload("Intro", placeholder, url)).toBe("Intro");
  });

  it("describes the picture with its file name, without characters that would break the Markdown", () => {
    const { body, placeholder } = startUpload("", 0, 1, "[draft] flow (v2).final.png");
    expect(finishUpload(body, placeholder, url)).toBe(`![draft flow (v2).final](${url})`);
  });
});
