import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Profile, Project } from "@/content/content";
import { coverOf } from "@/content/project-cover";
import { visitorProfile, visitorProject } from "@/content/visitor-content";
import { isStoredFileUrl } from "@/media/upload-rules";
import { safeAccentColour } from "./accent";

// The images apps show beside a shared link (Open Graph), drawn in the site's
// style: its dark background, a glow of the Profile's accent colour, and Geist,
// the font next/og ships with. Each opengraph-image route hands its two
// exports to the pair here: the image's metadata, and the image.

/** What one link preview image is, for generateImageMetadata. */
const previewImage = (alt: string) => ({ id: "preview", alt, size: previewImageSize, contentType: "image/png" });

/** The home page's and /projects' preview, described; none before there is a Profile. */
export async function ownerPreviewMetadata() {
  const profile = await visitorProfile();
  return profile ? [previewImage(`${profile.name}, ${profile.role}`)] : [];
}

/** The home page's and /projects' preview image. */
export async function ownerPreview() {
  const profile = await visitorProfile();
  if (!profile) return new Response(null, { status: 404 });
  return ownerPreviewImage(profile);
}

/**
 * A Case Study's preview, described; none for a Draft's slug or an unknown
 * one, so their pages carry no image tag and no preview gives a Draft away.
 */
export async function caseStudyPreviewMetadata(slug: string) {
  const [project, profile] = await Promise.all([visitorProject(slug), visitorProfile()]);
  return project && profile ? [previewImage(`${project.title}, a Case Study by ${profile.name}`)] : [];
}

/** A Case Study's preview image; not found for a Draft's slug or an unknown one. */
export async function caseStudyPreview(slug: string) {
  const [project, profile] = await Promise.all([visitorProject(slug), visitorProfile()]);
  if (!project || !profile) return new Response(null, { status: 404 });
  return caseStudyPreviewImage(project, profile);
}

/** The size every link preview app expects. */
const previewImageSize = { width: 1200, height: 630 };

/** The site's colours, as in globals.css. */
const siteColours = { background: "#0b0d12", surface: "#151821", foreground: "#e9ebf1", muted: "#8b91a3" };

/**
 * The accent with an alpha, in the #RRGGBBAA form the image renderer
 * understands (it has no color-mix). The accent must be #RRGGBB, as
 * safeAccentColour always returns.
 */
const withAlpha = (accent: string, alpha: number) =>
  `${accent}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;

/** The site's still backdrop: the accent glowing from the top right and, fainter, the bottom left. */
const backdrop = (accent: string) =>
  [
    `radial-gradient(ellipse 70% 60% at 85% 10%, ${withAlpha(accent, 0.22)}, transparent 70%)`,
    `radial-gradient(ellipse 60% 50% at 10% 95%, ${withAlpha(accent, 0.12)}, transparent 70%)`,
    siteColours.background,
  ].join(", ");

/** The Owner's name and role, drawn: the preview for the home page and /projects. */
function ownerPreviewImage(profile: Pick<Profile, "name" | "role" | "accentColour">) {
  const accent = safeAccentColour(profile.accentColour);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: backdrop(accent),
          color: siteColours.foreground,
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: accent }}>Portfolio</div>
        <div style={{ marginTop: 28, fontSize: 96, letterSpacing: -3, lineHeight: 1.05 }}>{profile.name}</div>
        <div style={{ marginTop: 24, fontSize: 44, color: siteColours.muted }}>{profile.role}</div>
      </div>
    ),
    previewImageSize,
  );
}

/**
 * A Case Study's preview: the Project's title beside its cover. A video cover,
 * or one that cannot be read, gives way to the accent-tinted panel the site
 * shows for a Project with no cover.
 */
async function caseStudyPreviewImage(
  project: Pick<Project, "title" | "coverUrl" | "coverKind">,
  profile: Pick<Profile, "name" | "accentColour">,
) {
  const accent = safeAccentColour(profile.accentColour);
  const cover = coverOf(project);
  const coverSrc = cover?.kind === "image" ? await previewCover(cover.url) : null;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: 64,
          background: backdrop(accent),
          color: siteColours.foreground,
        }}
      >
        <div style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: accent }}>Case Study</div>
          <div style={{ fontSize: project.title.length > 40 ? 52 : 68, letterSpacing: -2, lineHeight: 1.08 }}>
            {project.title}
          </div>
          <div style={{ fontSize: 26, color: siteColours.muted }}>{profile.name}</div>
        </div>
        <div
          style={{
            width: 560,
            height: 350,
            display: "flex",
            borderRadius: 32,
            overflow: "hidden",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            background: `radial-gradient(circle at 25% 20%, ${withAlpha(accent, 0.4)}, transparent 65%), ${siteColours.surface}`,
          }}
        >
          {coverSrc && (
            // eslint-disable-next-line @next/next/no-img-element -- drawn by the image renderer, not a browser
            <img src={coverSrc} width={560} height={350} alt="" style={{ objectFit: "cover" }} />
          )}
        </div>
      </div>
    ),
    previewImageSize,
  );
}

/**
 * An uploaded cover image as a JPEG data URL at twice the size it is drawn,
 * or null when it cannot be read. The renderer reads neither WebP nor AVIF,
 * both of which the Owner may upload, so every cover is converted. Only the
 * site's own uploads are fetched.
 */
async function previewCover(url: string): Promise<string | null> {
  if (!isStoredFileUrl(url)) return null;
  try {
    return await convertedCover(url);
  } catch {
    return null;
  }
}

/**
 * Each upload has its own URL, so a converted cover is kept as long as
 * possible. A failure throws, and so is not kept: the next request tries again.
 */
async function convertedCover(url: string): Promise<string> {
  "use cache";
  cacheLife("max");
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The cover could not be fetched: ${response.status}`);
  const jpeg = await sharp(Buffer.from(await response.arrayBuffer()))
    .resize(1120, 700, { fit: "cover" })
    .jpeg({ quality: 82 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}
