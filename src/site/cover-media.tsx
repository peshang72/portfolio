"use client";

import Image from "next/image";
import type { ProjectCover } from "@/content/content";
import { isStoredFileUrl } from "@/media/upload-rules";
import { useReducedMotion } from "./motion-preference";

/**
 * A Project's cover, filling a 16:10 frame: an image, or a muted video that
 * loops, and stays on its first frame under reduced motion. With no cover,
 * an accent-tinted panel stands in.
 */
export function CoverMedia({
  cover,
  sizes,
  priority = false,
  className = "",
}: {
  cover: ProjectCover | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const frame = `relative aspect-[16/10] overflow-hidden bg-surface ${className}`;
  // Only uploaded files: next/image refuses hosts next.config.ts does not allow.
  if (!cover || !isStoredFileUrl(cover.url)) {
    return (
      <div
        aria-hidden
        className={frame}
        style={{
          background:
            "radial-gradient(circle at 25% 20%, color-mix(in srgb, var(--accent) 40%, transparent), transparent 65%), var(--surface)",
        }}
      />
    );
  }
  return (
    <div className={frame}>
      {cover.kind === "video" ? (
        <video
          key={reduced ? "still" : "playing"}
          src={cover.url}
          muted
          loop
          playsInline
          autoPlay={!reduced}
          preload="metadata"
          aria-hidden
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        // The title sits beside every cover, so the cover adds nothing for a screen reader.
        <Image src={cover.url} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      )}
    </div>
  );
}
