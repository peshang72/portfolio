"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { appAuth } from "@/auth/auth";
import { requireOwner, signInPath } from "@/auth/owner-session";
import { ownerContent } from "./owner-content";
import { profileUpdateFromForm } from "./profile-form-data";
import { projectPath, projectsPath, timelinePath } from "./paths";
import { projectInputFromForm } from "./project-form-data";
import { timelineEntryInputFromForm } from "./timeline-form-data";
import { del } from "@vercel/blob";
import {
  NotOwnerError,
  ProjectNotFoundError,
  TimelineEntryNotFoundError,
  type Content,
  type OwnerChoiceResult,
  type ProfileFile,
} from "@/content/content";
import type { ProfileErrors } from "@/content/profile-validation";
import type { ProjectErrors } from "@/content/project-validation";
import type { TimelineEntryErrors } from "@/content/timeline-validation";
import { isStoredFileUrl, isStoredUploadUrl, isUploadUse } from "@/media/upload-rules";

/**
 * Runs a write as the Owner. Anyone else is sent to sign-in; a Project or
 * Timeline Entry that no longer exists (deleted in another tab) sends the
 * Owner back to its list.
 */
async function asOwner<T>(write: (content: Content) => Promise<T>): Promise<T> {
  const session = await requireOwner();
  try {
    return await write(ownerContent(session));
  } catch (error) {
    if (error instanceof NotOwnerError) redirect(signInPath);
    if (error instanceof ProjectNotFoundError) redirect(projectsPath);
    if (error instanceof TimelineEntryNotFoundError) redirect(timelinePath);
    throw error;
  }
}

/**
 * Deletes a file nothing points at any more. If that fails, it is only an
 * unused file in the store, so the save that freed it still stands.
 */
async function deleteStoredFile(url: string | null) {
  if (!url || !isStoredFileUrl(url)) return;
  await del(url).catch((error) => console.error("Could not delete an unused file:", error));
}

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
  const result = await asOwner((content) => content.updateProfile(profileUpdateFromForm(form)));
  return result.ok ? { status: "saved", savedAt: Date.now() } : { status: "invalid", errors: result.errors };
}

export type SaveProfileFileResult = { ok: true } | { ok: false; message: string };

/**
 * Points the Profile's photo or CV at a file the Owner has just uploaded to
 * Vercel Blob, then deletes the file it replaced.
 */
export async function saveProfileFile(file: ProfileFile, url: string): Promise<SaveProfileFileResult> {
  if (!isUploadUse(file) || !isStoredUploadUrl(file, url)) {
    return { ok: false, message: "That upload did not finish. Try again." };
  }
  const { replaced } = await asOwner((content) => content.replaceProfileFile(file, url));
  await deleteStoredFile(replaced);
  return { ok: true };
}

export type SaveProjectState =
  | { status: "idle" }
  | { status: "saved"; savedAt: number; slug: string }
  | { status: "invalid"; errors: ProjectErrors };

/**
 * Saves the Project form: creates a Draft when projectId is null, and then
 * opens it for editing, or updates the Project. The content module refreshes
 * the public pages on success.
 */
export async function saveProject(
  projectId: number | null,
  _previous: SaveProjectState,
  form: FormData,
): Promise<SaveProjectState> {
  const input = projectInputFromForm(form);
  if (projectId === null) {
    const result = await asOwner((content) => content.createProject(input));
    if (!result.ok) return { status: "invalid", errors: result.errors };
    redirect(projectPath(result.id));
  }
  const result = await asOwner((content) => content.updateProject(projectId, input));
  if (!result.ok) return { status: "invalid", errors: result.errors };
  await deleteStoredFile(result.replacedCover);
  return { status: "saved", savedAt: Date.now(), slug: result.slug };
}

/** Publishes a Project, or turns it back into a Draft. */
export async function setProjectPublished(projectId: number, publish: boolean) {
  await asOwner((content) => (publish ? content.publishProject(projectId) : content.unpublishProject(projectId)));
}

/** Deletes a Project and its cover, once the Owner has confirmed, and goes back to the list. */
export async function deleteProject(projectId: number) {
  const { deletedCover } = await asOwner((content) => content.deleteProject(projectId));
  await deleteStoredFile(deletedCover);
  redirect(projectsPath);
}

/** Features a Published Project on the home page, or stops Featuring it. */
export async function setProjectFeatured(projectId: number, feature: boolean): Promise<OwnerChoiceResult> {
  return asOwner(async (content) => {
    if (feature) return content.featureProject(projectId);
    await content.unfeatureProject(projectId);
    return { ok: true };
  });
}

/** Saves the order the Owner dragged the Projects into: every Project's id, first to last. */
export async function reorderProjects(projectIds: number[]): Promise<OwnerChoiceResult> {
  // Anything can arrive from the browser: only a list of ids reaches the content module.
  if (!Array.isArray(projectIds) || !projectIds.every(Number.isSafeInteger)) {
    return { ok: false, error: "That order could not be read. Reload and try again." };
  }
  return asOwner((content) => content.reorderProjects(projectIds));
}

export type SaveTimelineEntryState =
  | { status: "idle" }
  | { status: "saved"; savedAt: number }
  | { status: "invalid"; errors: TimelineEntryErrors };

/**
 * Saves the Timeline Entry form: creates one when entryId is null, and then
 * goes back to the Timeline, or updates it. The content module refreshes the
 * home page on success.
 */
export async function saveTimelineEntry(
  entryId: number | null,
  _previous: SaveTimelineEntryState,
  form: FormData,
): Promise<SaveTimelineEntryState> {
  const input = timelineEntryInputFromForm(form);
  const result = await asOwner((content) =>
    entryId === null ? content.createTimelineEntry(input) : content.updateTimelineEntry(entryId, input),
  );
  if (!result.ok) return { status: "invalid", errors: result.errors };
  if (entryId === null) redirect(timelinePath);
  return { status: "saved", savedAt: Date.now() };
}

/** Deletes a Timeline Entry, once the Owner has confirmed, and goes back to the Timeline. */
export async function deleteTimelineEntry(entryId: number) {
  await asOwner((content) => content.deleteTimelineEntry(entryId));
  redirect(timelinePath);
}

/** Saves the order the Owner dragged the Timeline into: every entry's id, first to last. */
export async function reorderTimelineEntries(entryIds: number[]): Promise<OwnerChoiceResult> {
  // Anything can arrive from the browser: only a list of ids reaches the content module.
  if (!Array.isArray(entryIds) || !entryIds.every(Number.isSafeInteger)) {
    return { ok: false, error: "That order could not be read. Reload and try again." };
  }
  return asOwner((content) => content.reorderTimelineEntries(entryIds));
}
