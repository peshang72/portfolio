"use client";

import { useId, useState } from "react";
import type { ProjectCover as Cover } from "@/content/content";
import { acceptedHint, acceptedTypes, mediaKindOf } from "@/media/upload-rules";
import { CoverMedia } from "@/site/cover-media";
import { projectFields } from "./project-form-data";
import { uploadFile } from "./upload-file";

type Status =
  | { state: "idle" }
  | { state: "uploading"; percentage: number }
  | { state: "uploaded" }
  | { state: "refused"; message: string };

/**
 * The Project's cover: an image or a short video. A chosen file uploads at
 * once, and the form saves it with everything else, so the Owner can still
 * leave without saving. The old cover is deleted only once the new one is saved.
 */
export function ProjectCoverField({
  value,
  onChange,
  onBusyChange,
  error,
}: {
  value: Cover | null;
  onChange: (cover: Cover | null) => void;
  /** Tells the form an upload is running, so it is not saved without the new cover. */
  onBusyChange: (busy: boolean) => void;
  error?: string;
}) {
  const id = useId();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const busy = status.state === "uploading";

  async function upload(file: File) {
    // Known before uploading: the cover's kind comes from the file's type, and
    // uploadFile refuses any type that is neither an image nor a video.
    const kind = mediaKindOf(file.type) ?? "image";
    onBusyChange(true);
    setStatus({ state: "uploading", percentage: 0 });
    const uploaded = await uploadFile("cover", file, (percentage) => setStatus({ state: "uploading", percentage }));
    onBusyChange(false);
    if (!uploaded.ok) {
      setStatus({ state: "refused", message: uploaded.message });
      return;
    }
    setStatus({ state: "uploaded" });
    onChange({ url: uploaded.url, kind });
  }

  const message = status.state === "refused" ? status.message : error;

  return (
    <div>
      <p className="text-sm font-medium">Cover</p>
      <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
        {acceptedHint("cover")} Shown 16:10 on the card and at the top of the Case Study. A video plays muted, on a loop.
      </p>
      <input type="hidden" name={projectFields.coverUrl} value={value?.url ?? ""} />
      <input type="hidden" name={projectFields.coverKind} value={value?.kind ?? ""} />
      <div className="mt-3 grid gap-4 sm:grid-cols-[14rem_1fr] sm:items-center">
        <CoverMedia
          cover={value}
          sizes="14rem"
          className="rounded-2xl border border-hairline"
        />
        <div>
          <input
            id={id}
            type="file"
            accept={acceptedTypes("cover").join(",")}
            aria-describedby={`${id}-hint ${id}-status`}
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Cleared, so choosing the same file again still uploads it.
              event.target.value = "";
              if (file) void upload(file);
            }}
          />
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={id}
              aria-disabled={busy || undefined}
              className="inline-flex h-10 cursor-pointer items-center rounded-full border border-hairline px-4 text-sm transition-colors hover:border-accent/50 aria-disabled:cursor-wait aria-disabled:opacity-60"
            >
              {value ? "Replace…" : "Choose a file…"}
            </label>
            {value && !busy && (
              <button
                type="button"
                onClick={() => {
                  setStatus({ state: "idle" });
                  onChange(null);
                }}
                className="inline-flex h-10 items-center rounded-full px-4 text-sm text-muted hover:text-foreground"
              >
                Remove
              </button>
            )}
          </div>
          <p id={`${id}-status`} aria-live="polite" className="mt-2 text-xs">
            {busy && <span className="text-muted">Uploading… {Math.round(status.percentage)}%</span>}
            {!busy && message && <span className="text-red-300">{message}</span>}
            {status.state === "uploaded" && <span className="text-muted">Uploaded. Save the Project to keep this cover.</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
