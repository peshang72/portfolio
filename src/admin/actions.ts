"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { appAuth } from "@/auth/auth";
import { requireOwner, signInPath } from "@/auth/owner-session";
import { ownerContent } from "./owner-content";
import { profileUpdateFromForm } from "./profile-form-data";
import { NotOwnerError } from "@/content/content";
import type { ProfileErrors } from "@/content/profile-validation";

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
