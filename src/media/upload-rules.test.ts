import { describe, expect, it } from "vitest";
import { acceptedHint, checkUpload, downloadUrl, isStoredFileUrl, isStoredProfileFileUrl, uploadTokenLimits } from "./upload-rules";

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

describe("recognising a stored Profile file", () => {
  const store = "https://abc123.public.blob.vercel-storage.com";

  it("recognises a photo uploaded as the Profile photo", () => {
    expect(isStoredProfileFileUrl("photo", `${store}/profile/photo-x7Yz.png`)).toBe(true);
  });

  it.each([
    ["a CV offered as the photo", "photo", `${store}/profile/cv-x7Yz.pdf`],
    ["a file stored for something else", "cv", `${store}/projects/cv.pdf`],
    ["a file on another site", "cv", "https://example.com/profile/cv.pdf"],
  ] as const)("does not recognise %s", (_, file, url) => {
    expect(isStoredProfileFileUrl(file, url)).toBe(false);
  });
});
