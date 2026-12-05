"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { Profile, ProfileFile } from "@/content/content";
import { acceptedHint, acceptedTypes, checkUpload, isStoredFileUrl, uploadPath, type UploadRequest } from "@/media/upload-rules";
import { saveProfileFile } from "./actions";

type Status =
  | { state: "idle" }
  | { state: "uploading"; percentage: number }
  | { state: "saving" }
  | { state: "saved" }
  | { state: "refused"; message: string };

const uploadUrl = "/api/media/upload";
// Vercel recommends uploading files this large in parts, which also retries failed parts.
const multipartFrom = 8 * 1024 * 1024; // 8 MB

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

function StatusLine({ status, savedText }: { status: Status; savedText: string }) {
  switch (status.state) {
    case "uploading":
      return <span className="text-muted">Uploading… {Math.round(status.percentage)}%</span>;
    case "saving":
      return <span className="text-muted">Saving…</span>;
    case "saved":
      return <span className="text-emerald-300">{savedText}</span>;
    case "refused":
      return <span className="text-red-300">{status.message}</span>;
    default:
      return null;
  }
}

/** One file on the Profile: shows the current one, and uploads its replacement as soon as it is chosen. */
function FileField({
  use,
  label,
  hint,
  savedText,
  current,
}: {
  use: ProfileFile;
  label: string;
  hint: string;
  savedText: string;
  current: React.ReactNode;
}) {
  const id = useId();
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const busy = status.state === "uploading" || status.state === "saving";

  async function uploadAndSave(file: File) {
    const check = checkUpload(use, file);
    if (!check.ok) {
      setStatus({ state: "refused", message: check.message });
      return;
    }
    setStatus({ state: "uploading", percentage: 0 });
    const extension = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase() : "";
    const request: UploadRequest = { use, type: file.type, size: file.size };
    let url: string;
    try {
      ({ url } = await upload(uploadPath(use, extension), file, {
        access: "public",
        handleUploadUrl: uploadUrl,
        clientPayload: JSON.stringify(request),
        contentType: file.type,
        multipart: file.size >= multipartFrom,
        onUploadProgress: ({ percentage }) => setStatus({ state: "uploading", percentage }),
      }));
    } catch (error) {
      setStatus({ state: "refused", message: uploadFailure(error) });
      return;
    }
    setStatus({ state: "saving" });
    const saved = await saveProfileFile(use, url);
    if (!saved.ok) {
      setStatus({ state: "refused", message: saved.message });
      return;
    }
    setStatus({ state: "saved" });
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      {current}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
        <input
          id={id}
          type="file"
          accept={acceptedTypes(use).join(",")}
          aria-describedby={`${id}-hint ${id}-status`}
          disabled={busy}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Cleared, so choosing the same file again still uploads it.
            event.target.value = "";
            if (file) void uploadAndSave(file);
          }}
        />
        <label
          htmlFor={id}
          aria-disabled={busy || undefined}
          className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-full border border-hairline px-4 text-sm transition-colors hover:border-accent/50 aria-disabled:cursor-wait aria-disabled:opacity-60"
        >
          Choose a file…
        </label>
        <p id={`${id}-status`} aria-live="polite" className="mt-2 text-xs">
          <StatusLine status={status} savedText={savedText} />
        </p>
      </div>
    </div>
  );
}

/** The Profile's photo and CV. Each saves on its own, as soon as its upload finishes. */
export function ProfileFiles({ profile }: { profile: Profile }) {
  const photo =
    profile.photoUrl && isStoredFileUrl(profile.photoUrl) ? (
      <Image
        src={profile.photoUrl}
        alt="Your current photo"
        width={80}
        height={80}
        className="size-20 shrink-0 rounded-2xl border border-hairline object-cover"
      />
    ) : (
      <div className="grid size-20 shrink-0 place-items-center rounded-2xl border border-dashed border-hairline text-xs text-muted">
        No photo
      </div>
    );
  const cv = (
    <div className="grid size-20 shrink-0 place-items-center rounded-2xl border border-hairline text-xs text-muted">
      {profile.cvUrl ? (
        <a href={profile.cvUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">
          View CV
        </a>
      ) : (
        "No CV"
      )}
    </div>
  );

  return (
    <section aria-labelledby="profile-files-heading" className="glass mt-10 space-y-6 rounded-[2rem] p-6 sm:p-8">
      <h2 id="profile-files-heading" className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
        Photo and CV
      </h2>
      <FileField
        use="photo"
        label="Photo"
        hint={`${acceptedHint("photo")} A square photo looks best.`}
        savedText="Photo saved. The public site shows it now."
        current={photo}
      />
      <FileField
        use="cv"
        label="CV"
        hint={`${acceptedHint("cv")} Visitors download the latest one.`}
        savedText="CV saved. Visitors now download this one."
        current={cv}
      />
    </section>
  );
}
