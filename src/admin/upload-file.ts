"use client";

import { upload } from "@vercel/blob/client";
import { checkUpload, extensionFor, uploadPath, type UploadRequest, type UploadUse } from "@/media/upload-rules";

const uploadUrl = "/api/media/upload";
// Vercel recommends uploading files this large in parts, which also retries failed parts.
const multipartFrom = 8 * 1024 * 1024; // 8 MB

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

/**
 * Turns a failed upload into a message the Owner can act on. Files of the
 * wrong type or size never get this far: the same check ran before sending.
 */
function uploadFailure(error: unknown): string {
  // The SDK reports any refusal from the token route this way, without its reason.
  if (error instanceof Error && /client token/.test(error.message)) {
    return "The upload could not start and nothing was saved. If you have been signed out, reload the page and sign in again.";
  }
  return "The upload failed and nothing was saved. Check your connection and try again.";
}

/**
 * Uploads a file for a use straight from the browser to Vercel Blob, after
 * checking it here first, so a refusal explains itself before anything is sent.
 */
export async function uploadFile(
  use: UploadUse,
  file: File,
  onProgress: (percentage: number) => void,
): Promise<UploadResult> {
  const check = checkUpload(use, file);
  if (!check.ok) return check;
  // From the type, so a video's address always shows it is a video, whatever the file was called.
  const extension = extensionFor(file.type);
  const request: UploadRequest = { use, type: file.type, size: file.size };
  try {
    const { url } = await upload(uploadPath(use, extension), file, {
      access: "public",
      handleUploadUrl: uploadUrl,
      clientPayload: JSON.stringify(request),
      contentType: file.type,
      multipart: file.size >= multipartFrom,
      onUploadProgress: ({ percentage }) => onProgress(percentage),
    });
    return { ok: true, url };
  } catch (error) {
    return { ok: false, message: uploadFailure(error) };
  }
}
