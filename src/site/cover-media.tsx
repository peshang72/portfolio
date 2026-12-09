"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectCover } from "@/content/content";
import { isStoredFileUrl } from "@/media/upload-rules";
import { useReducedMotion } from "./motion-preference";

/**
 * A Project's cover, filling a 16:10 frame: an image, or a muted looping
 * video (CoverVideo). With no cover, an accent-tinted panel stands in.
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
        <CoverVideo src={cover.url} eager={priority} />
      ) : (
        // The title sits beside every cover, so the cover adds nothing for a screen reader.
        <Image src={cover.url} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      )}
    </div>
  );
}

/**
 * A video cover. It downloads nothing until it first comes into view (unless
 * `eager`, for a cover at the top of the page), then plays only while in
 * view, and never while its page is hidden. Under reduced motion it stays on
 * its first frame.
 */
function CoverVideo({ src, eager }: { src: string; eager: boolean }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(eager);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return video.pause();
      // The source arrives with the next render, which observes again and plays.
      if (!seen) return setSeen(true);
      // Refused only if the browser blocks even muted autoplay: the cover then stays still.
      if (!reduced) video.play().catch(() => {});
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      // Also when Next hides the page (it keeps it, hidden, for going back).
      video.pause();
    };
  }, [seen, reduced]);

  return (
    <video
      ref={ref}
      src={seen ? src : undefined}
      muted
      loop
      playsInline
      preload={seen ? "metadata" : "none"}
      aria-hidden
      className="absolute inset-0 size-full object-cover"
    />
  );
}
