"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { appAuth } from "@/auth/auth";
import { requireOwner, signInPath } from "@/auth/owner-session";
import { ownerContent } from "./owner-content";
import { profileUpdateFromForm } from "./profile-form-data";
import { del } from "@vercel/blob";
import { NotOwnerError, type ProfileFile } from "@/content/content";
import type { ProfileErrors } from "@/content/profile-validation";
import { isStoredFileUrl, isStoredProfileFileUrl, isUploadUse } from "@/media/upload-rules";

/** Starts a GitHub sign-in. better-auth sends a refused account back to sign-in with ?error=. */
export async function signInWithGithub() {
  const { url } = await appAuth().api.signInSocial({
    body: { provider: "github", callbackURL: "/admin", errorCallbackURL: signInPath },
    headers: await headers(),
  });
  if (!url) throw new Error("GitHub sign-in did not return a URL.");
  redirect(url);
}

export async function signOut() {
  await appAuth().api.signOut({ headers: await headers() });
  redirect(signInPath);
}

export type SaveProfileState =
  | { status: "idle" }
  | { status: "saved"; savedAt: number }
  | { status: "invalid"; errors: ProfileErrors };

/** Saves the Profile form. The content module refreshes the public pages on success. */
export async function saveProfile(_previous: SaveProfileState, form: FormData): Promise<SaveProfileState> {
  const session = await requireOwner();
  try {
    const result = await ownerContent(session).updateProfile(profileUpdateFromForm(form));
    return result.ok ? { status: "saved", savedAt: Date.now() } : { status: "invalid", errors: result.errors };
  } catch (error) {
    if (error instanceof NotOwnerError) redirect(signInPath);
    throw error;
  }
}

export type SaveProfileFileResult = { ok: true } | { ok: false; message: string };

/**
 * Points the Profile's photo or CV at a file the Owner has just uploaded to
 * Vercel Blob, then deletes the file it replaced.
 */
export async function saveProfileFile(file: ProfileFile, url: string): Promise<SaveProfileFileResult> {
  const session = await requireOwner();
  if (!isUploadUse(file) || !isStoredProfileFileUrl(file, url)) {
    return { ok: false, message: "That upload did not finish. Try again." };
  }
  let replaced: string | null;
  try {
    ({ replaced } = await ownerContent(session).replaceProfileFile(file, url));
  } catch (error) {
    if (error instanceof NotOwnerError) redirect(signInPath);
    throw error;
  }
  // The Profile no longer points at the old file. If deleting it fails, it is
  // only an unused file in the store, so the save still stands.
  if (replaced && isStoredFileUrl(replaced)) {
    await del(replaced).catch((error) => console.error("Could not delete the replaced file:", error));
  }
  return { ok: true };
}
