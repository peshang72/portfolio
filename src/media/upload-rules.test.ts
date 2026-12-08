import { describe, expect, it } from "vitest";
import {
  acceptedHint,
  checkUpload,
  downloadUrl,
  extensionFor,
  isStoredFileUrl,
  isStoredUploadUrl,
  isVideoUrl,
  mediaKindOf,
  uploadTokenLimits,
} from "./upload-rules";

const MB = 1024 * 1024;

describe("checking a file before it is uploaded", () => {
  it.each(["image/jpeg", "image/png", "image/webp", "image/avif"])("accepts a %s Profile photo", (type) => {
    expect(checkUpload("photo", { type, size: 2 * MB })).toEqual({ ok: true });
  });

  it("accepts a PDF CV", () => {
    expect(checkUpload("cv", { type: "application/pdf", size: 1 * MB })).toEqual({ ok: true });
  });

  it.each([
    ["photo", "application/pdf", "Choose an image: JPEG, PNG, WebP, AVIF or GIF."],
    ["photo", "image/svg+xml", "Choose an image: JPEG, PNG, WebP, AVIF or GIF."],
    ["photo", "", "Choose an image: JPEG, PNG, WebP, AVIF or GIF."],
    ["cv", "image/png", "Choose a PDF."],
    ["cv", "application/msword", "Choose a PDF."],
  ] as const)("refuses a %s of type %j, saying what is accepted", (use, type, message) => {
    expect(checkUpload(use, { type, size: 1 * MB })).toEqual({ ok: false, message });
  });

  it("accepts a file of exactly 20 MB, and refuses one byte more, saying how big it is", () => {
    expect(checkUpload("cv", { type: "application/pdf", size: 20 * MB })).toEqual({ ok: true });
    expect(checkUpload("cv", { type: "application/pdf", size: 20 * MB + 1 })).toEqual({
      ok: false,
      message: "That file is 20.0 MB. Files can be up to 20 MB.",
    });
  });

  it("refuses an empty file", () => {
    expect(checkUpload("photo", { type: "image/png", size: 0 })).toEqual({ ok: false, message: "That file is empty." });
  });
});

describe("the limits written into an upload token", () => {
  const payload = (value: unknown) => JSON.stringify(value);

  it("lets Vercel Blob store only the use's formats, up to 20 MB, under a fresh URL", () => {
    expect(uploadTokenLimits("profile/cv.pdf", payload({ use: "cv", type: "application/pdf", size: 1 * MB }))).toEqual({
      ok: true,
      limits: {
        allowedContentTypes: ["application/pdf"],
        maximumSizeInBytes: 20 * MB,
        addRandomSuffix: true,
      },
    });
  });

  it("refuses a file stored somewhere other than where its use belongs", () => {
    expect(uploadTokenLimits("profile/photo.pdf", payload({ use: "cv", type: "application/pdf", size: 1 * MB }))).toEqual({
      ok: false,
      message: expect.any(String),
    });
  });

  it("refuses a file the browser should already have refused", () => {
    expect(uploadTokenLimits("profile/photo.mp4", payload({ use: "photo", type: "video/mp4", size: 1 * MB }))).toEqual({
      ok: false,
      message: "Choose an image: JPEG, PNG, WebP, AVIF or GIF.",
    });
  });

  it.each([
    ["no payload", null],
    ["a payload that is not JSON", "photo"],
    ["an unknown use", payload({ use: "avatar", type: "image/png", size: 1 })],
    ["a missing size", payload({ use: "photo", type: "image/png" })],
  ])("refuses %s", (_, clientPayload) => {
    expect(uploadTokenLimits("profile/photo.png", clientPayload)).toEqual({ ok: false, message: expect.any(String) });
  });
});

describe("recognising a stored file", () => {
  const stored = "https://abc123.public.blob.vercel-storage.com/profile/photo-x7Yz.png";

  it("recognises a file in the Vercel Blob store", () => {
    expect(isStoredFileUrl(stored)).toBe(true);
  });

  it.each([
    ["any other site", "https://example.com/photo.png"],
    ["a look-alike host", "https://blob.vercel-storage.com.example.com/photo.png"],
    ["plain http", "http://abc123.public.blob.vercel-storage.com/photo.png"],
    ["something that is not a URL", "photo.png"],
  ])("does not recognise %s", (_, url) => {
    expect(isStoredFileUrl(url)).toBe(false);
  });

  it("links a stored file so that it downloads", () => {
    expect(downloadUrl(stored)).toBe(`${stored}?download=1`);
  });

  it("links any other file as it is", () => {
    expect(downloadUrl("https://example.com/cv.pdf")).toBe("https://example.com/cv.pdf");
  });
});

describe("telling the Owner what each file may be", () => {
  it.each([
    ["photo", "JPEG, PNG, WebP, AVIF or GIF, up to 20 MB."],
    ["cv", "PDF, up to 20 MB."],
  ] as const)("describes what a %s may be", (file, hint) => {
    expect(acceptedHint(file)).toBe(hint);
  });
});

describe("recognising a stored upload", () => {
  const store = "https://abc123.public.blob.vercel-storage.com";

  it("recognises a photo uploaded as the Profile photo", () => {
    expect(isStoredUploadUrl("photo", `${store}/profile/photo-x7Yz.png`)).toBe(true);
  });

  it.each([
    ["a CV offered as the photo", "photo", `${store}/profile/cv-x7Yz.pdf`],
    ["a file stored for something else", "cv", `${store}/projects/cv.pdf`],
    ["a file on another site", "cv", "https://example.com/profile/cv.pdf"],
  ] as const)("does not recognise %s", (_, file, url) => {
    expect(isStoredUploadUrl(file, url)).toBe(false);
  });
});

describe("a Project cover", () => {
  const store = "https://abc123.public.blob.vercel-storage.com";

  it.each(["image/png", "image/webp", "video/mp4", "video/webm"])("may be a %s", (type) => {
    expect(checkUpload("cover", { type, size: 5 * MB })).toEqual({ ok: true });
  });

  it("may not be a PDF, saying what is accepted", () => {
    expect(checkUpload("cover", { type: "application/pdf", size: 1 * MB })).toEqual({
      ok: false,
      message: "Choose an image or a video: JPEG, PNG, WebP, AVIF, GIF, MP4 or WebM.",
    });
  });

  it("is described for its field", () => {
    expect(acceptedHint("cover")).toBe("JPEG, PNG, WebP, AVIF, GIF, MP4 or WebM, up to 20 MB.");
  });

  it("gets a token for images and videos, stored with the Projects", () => {
    expect(
      uploadTokenLimits("projects/cover.mp4", JSON.stringify({ use: "cover", type: "video/mp4", size: 1 * MB })),
    ).toMatchObject({
      ok: true,
      limits: { allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "video/mp4", "video/webm"] },
    });
  });

  it("refuses a token for a cover stored with the Profile", () => {
    expect(
      uploadTokenLimits("profile/photo.png", JSON.stringify({ use: "cover", type: "image/png", size: 1 * MB })),
    ).toMatchObject({ ok: false });
  });

  it.each([
    ["an image", "image/avif", "image"],
    ["a video", "video/webm", "video"],
    ["anything else", "application/pdf", null],
  ] as const)("knows %s is shown as %s", (_, type, kind) => {
    expect(mediaKindOf(type)).toBe(kind);
  });

  it("is recognised once stored as a cover, and not as anything else", () => {
    expect(isStoredUploadUrl("cover", `${store}/projects/cover-x7Yz.mp4`)).toBe(true);
    expect(isStoredUploadUrl("cover", `${store}/profile/photo-x7Yz.png`)).toBe(false);
    expect(isStoredUploadUrl("photo", `${store}/projects/cover-x7Yz.png`)).toBe(false);
  });
});

describe("a picture or video in a Case Study body", () => {
  const store = "https://abc123.public.blob.vercel-storage.com";

  it.each(["image/png", "image/gif", "video/mp4", "video/webm"])("may be a %s, by the same rules as a cover", (type) => {
    expect(checkUpload("body", { type, size: 5 * MB })).toEqual({ ok: true });
    expect(checkUpload("body", { type, size: 20 * MB + 1 })).toMatchObject({ ok: false });
  });

  it("may not be a PDF", () => {
    expect(checkUpload("body", { type: "application/pdf", size: 1 * MB })).toMatchObject({ ok: false });
  });

  it("gets a token only when stored with the Projects' body media, not as a cover", () => {
    const request = JSON.stringify({ use: "body", type: "video/mp4", size: 1 * MB });
    expect(uploadTokenLimits("projects/body.mp4", request)).toMatchObject({ ok: true });
    expect(uploadTokenLimits("projects/cover.mp4", request)).toMatchObject({ ok: false });
    expect(isStoredUploadUrl("body", `${store}/projects/body-x7Yz.mp4`)).toBe(true);
    expect(isStoredUploadUrl("cover", `${store}/projects/body-x7Yz.mp4`)).toBe(false);
  });
});

describe("the extension a stored file is given", () => {
  it.each([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["video/mp4", ".mp4"],
    ["video/webm", ".webm"],
    ["application/pdf", ".pdf"],
    ["text/plain", ""],
  ])("comes from its type, %s, whatever the file was called", (type, extension) => {
    expect(extensionFor(type)).toBe(extension);
  });
});

describe("recognising a video by its address", () => {
  it.each([
    "https://abc123.public.blob.vercel-storage.com/projects/body-x7Yz.mp4",
    "https://example.com/demo.WEBM",
    "https://example.com/demo.mp4?download=1",
  ])("knows %s is a video", (url) => {
    expect(isVideoUrl(url)).toBe(true);
  });

  it.each(["https://example.com/shot.png", "https://example.com/mp4", "not a url.mp4", ""])("knows %j is not", (url) => {
    expect(isVideoUrl(url)).toBe(false);
  });
});
