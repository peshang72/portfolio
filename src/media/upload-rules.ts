// What the Owner may upload, checked twice: in the browser, so a refusal
// explains itself before anything is sent, and again by Vercel Blob itself,
// through the limits written into each upload token.

import type { ProfileFile } from "@/content/content";
import type { MediaKind } from "@/db/schema";

const MB = 1024 * 1024;

/** The largest file the Owner may upload: about 20 MB. */
export const maxUploadBytes = 20 * MB;

/** Accepted file formats, by kind, with the names the Owner sees in messages. */
const formats = {
  image: {
    types: { "image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WebP", "image/avif": "AVIF", "image/gif": "GIF" },
    ask: "an image",
  },
  video: { types: { "video/mp4": "MP4", "video/webm": "WebM" }, ask: "a video" },
  pdf: { types: { "application/pdf": "PDF" }, ask: "a PDF" },
} as const;

/** The extension each accepted type is stored with. */
const extensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "application/pdf": ".pdf",
};

type FileFormat = keyof typeof formats;

/**
 * What each use may be, and where it is stored. A Project's cover, and the
 * pictures and videos in a Case Study's body, may be an image or a video.
 */
const uses = {
  photo: { formats: ["image"], path: "profile/photo" },
  cv: { formats: ["pdf"], path: "profile/cv" },
  cover: { formats: ["image", "video"], path: "projects/cover" },
  body: { formats: ["image", "video"], path: "projects/body" },
} as const satisfies Record<ProfileFile | "cover" | "body", { formats: FileFormat[]; path: string }>;

/** What an upload is for: one of the Profile's files, a Project's cover, or media in a Case Study's body. */
export type UploadUse = keyof typeof uses;

export function isUploadUse(value: unknown): value is UploadUse {
  return typeof value === "string" && Object.hasOwn(uses, value);
}

const typesOf = (format: FileFormat): Record<string, string> => formats[format].types;

/** The media types accepted for a use. */
export function acceptedTypes(use: UploadUse): string[] {
  return uses[use].formats.flatMap((format) => Object.keys(typesOf(format)));
}

/** A list as a person reads it: "JPEG, PNG or GIF". */
function orList(items: readonly string[]): string {
  return items.length === 1 ? items[0] : `${items.slice(0, -1).join(", ")} or ${items.at(-1)}`;
}

/** The accepted formats' names: "JPEG, PNG or GIF". */
function formatNames(use: UploadUse): string {
  return orList(uses[use].formats.flatMap((format) => Object.values(typesOf(format))));
}

function askFor(use: UploadUse): string {
  const ask = orList(uses[use].formats.map((format) => formats[format].ask));
  return acceptedTypes(use).length === 1 ? `Choose ${ask}.` : `Choose ${ask}: ${formatNames(use)}.`;
}

/** What a use accepts, for the hint beside its field. */
export function acceptedHint(use: UploadUse): string {
  return `${formatNames(use)}, up to ${maxUploadBytes / MB} MB.`;
}

/** Where an upload for a use is stored. The token route lets Vercel Blob add a random suffix. */
export function uploadPath(use: UploadUse, extension: string): string {
  return `${uses[use].path}${extension}`;
}

/**
 * The extension a file of this type is stored with, or "" for a type that is
 * never accepted. It comes from the type, not the file's name, so a stored
 * video's address always says it is a video.
 */
export function extensionFor(type: string): string {
  return Object.hasOwn(extensions, type) ? extensions[type] : "";
}

/**
 * Whether an address is a video, by its extension: how a Case Study's body
 * tells a video from a picture, since both are written as Markdown images.
 */
export function isVideoUrl(url: string): boolean {
  let path: string;
  try {
    path = new URL(url).pathname.toLowerCase();
  } catch {
    return false;
  }
  return Object.keys(formats.video.types).some((type) => path.endsWith(extensionFor(type)));
}

/** How a file of this media type is shown: as an image, as a video, or (null) not at all. */
export function mediaKindOf(type: string): MediaKind | null {
  if (Object.hasOwn(formats.image.types, type)) return "image";
  if (Object.hasOwn(formats.video.types, type)) return "video";
  return null;
}

export type UploadCheck = { ok: true } | { ok: false; message: string };

/** Whether a file may be uploaded for a use, or a message saying why not. */
export function checkUpload(use: UploadUse, file: { type: string; size: number }): UploadCheck {
  if (!acceptedTypes(use).includes(file.type)) return { ok: false, message: askFor(use) };
  if (file.size <= 0) return { ok: false, message: "That file is empty." };
  if (file.size > maxUploadBytes) {
    const size = (file.size / MB).toFixed(1);
    return { ok: false, message: `That file is ${size} MB. Files can be up to ${maxUploadBytes / MB} MB.` };
  }
  return { ok: true };
}

/** What the browser tells the token route about the file it is about to upload. */
export type UploadRequest = { use: UploadUse; type: string; size: number };

export type UploadTokenLimits =
  | {
      ok: true;
      limits: { allowedContentTypes: string[]; maximumSizeInBytes: number; addRandomSuffix: true };
    }
  | { ok: false; message: string };

function readUploadRequest(clientPayload: string | null): UploadRequest | null {
  if (!clientPayload) return null;
  let value: unknown;
  try {
    value = JSON.parse(clientPayload);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const { use, type, size } = value as Record<string, unknown>;
  if (!isUploadUse(use) || typeof type !== "string" || typeof size !== "number") return null;
  return { use, type, size };
}

/**
 * The limits for an upload token, read from the browser's description of the
 * file. Vercel Blob enforces them itself, so a file of the wrong type or size
 * is never stored, whatever the browser claimed. Every upload gets a fresh
 * URL, so a replaced photo or CV is never served stale from a cache.
 */
export function uploadTokenLimits(pathname: string, clientPayload: string | null): UploadTokenLimits {
  const request = readUploadRequest(clientPayload);
  if (!request) return { ok: false, message: "The upload did not say what the file is for." };
  if (!pathname.startsWith(uploadPath(request.use, ""))) {
    return { ok: false, message: "The upload is not stored where its use belongs." };
  }
  const check = checkUpload(request.use, request);
  if (!check.ok) return check;
  return {
    ok: true,
    limits: { allowedContentTypes: acceptedTypes(request.use), maximumSizeInBytes: maxUploadBytes, addRandomSuffix: true },
  };
}

/** Public files in a Vercel Blob store are served from <store>.public.blob.vercel-storage.com. */
export const storedFileHost = "*.public.blob.vercel-storage.com";

/** Whether a URL points at a file in the Vercel Blob store: the only files the site saves, shows or deletes. */
export function isStoredFileUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && hostname.endsWith(storedFileHost.slice(1));
  } catch {
    return false;
  }
}

/**
 * Whether a URL is a stored file uploaded for this use: what the Owner may
 * save as the photo, the CV or a cover. Its path shows what it was uploaded
 * for, and that upload's token only allowed that use's formats.
 */
export function isStoredUploadUrl(use: UploadUse, url: string): boolean {
  return isStoredFileUrl(url) && new URL(url).pathname.startsWith(`/${uploadPath(use, "")}`);
}

/** A link that downloads a stored file rather than opening it. Other links are left as they are. */
export function downloadUrl(url: string): string {
  if (!isStoredFileUrl(url)) return url;
  const link = new URL(url);
  link.searchParams.set("download", "1");
  return link.toString();
}
