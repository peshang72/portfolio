import type { ComponentProps, ElementType } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { isVideoUrl } from "@/media/upload-rules";
import { BodyVideo } from "./body-video";

/**
 * A Markdown element with the site's styles. react-markdown also passes the
 * syntax tree node, which must not reach the DOM.
 */
function styled<
  T extends "h2" | "h3" | "h4" | "p" | "a" | "ul" | "ol" | "blockquote" | "code" | "pre" | "table" | "th" | "td" | "strong",
>(Tag: T, className: string) {
  return function Styled(props: ComponentProps<T> & { node?: unknown }) {
    const rest: Record<string, unknown> = { ...props };
    delete rest.node;
    const Element = Tag as ElementType;
    return <Element {...rest} className={className} />;
  };
}

const Table = styled("table", "w-full text-left text-[0.9375rem]");
const heading2 = styled("h2", "mt-14 text-2xl font-semibold tracking-tight text-balance text-foreground");

/**
 * The title that marks a Markdown image as a video, for a video whose address
 * does not end in .mp4 or .webm: ![description](address "video").
 */
const videoTitle = "video";

/** Pictures and videos run the full width of the text, set apart from it. */
const media = "my-10 block w-full rounded-2xl border border-hairline";

// The Owner's headings start at ## because the title is the page's <h1>; a
// stray # is shown as an <h2> so the outline stays in order.
const components: Components = {
  h1: heading2,
  h2: heading2,
  h3: styled("h3", "mt-10 text-xl font-semibold tracking-tight text-balance text-foreground"),
  h4: styled("h4", "mt-8 font-semibold text-foreground"),
  p: styled("p", "mt-6"),
  strong: styled("strong", "font-semibold text-foreground"),
  a: styled("a", "text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"),
  ul: styled("ul", "mt-6 list-disc space-y-2.5 pl-6 marker:text-accent/70"),
  ol: styled("ol", "mt-6 list-decimal space-y-2.5 pl-6 marker:text-muted"),
  blockquote: styled("blockquote", "mt-8 border-l-2 border-accent/60 pl-5 text-muted italic"),
  code: styled("code", "rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[0.875em] [hyphens:none]"),
  pre: styled(
    "pre",
    "mt-8 overflow-x-auto rounded-2xl border border-hairline bg-surface p-5 font-mono text-sm leading-6 [&_code]:bg-transparent [&_code]:p-0",
  ),
  hr: () => <hr className="mt-12 border-hairline" />,
  table: (props) => (
    <div className="mt-8 overflow-x-auto">
      <Table {...props} />
    </div>
  ),
  th: styled("th", "border-b border-hairline px-3 py-2 font-medium text-foreground"),
  td: styled("td", "border-b border-hairline px-3 py-2"),
  img: ({ src, alt, title }) => {
    // An unsafe address, or an upload's placeholder, arrives empty: there is nothing to show.
    if (typeof src !== "string" || !src) return null;
    if (isVideoUrl(src) || title === videoTitle) return <BodyVideo src={src} description={alt ?? ""} className={media} />;
    // A picture in the body may be from any site, which next/image refuses, so it loads as it is.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} loading="lazy" className={media} />;
  },
};

/**
 * A Case Study's free-form body, written in Markdown (with GitHub's tables
 * and task lists), typeset for long reading: a comfortable measure, generous
 * leading, and paragraphs that avoid lone last words. A Markdown image whose
 * address is a video, or whose title is "video", plays as a muted, looping video. Raw HTML in it is never
 * rendered, and unsafe links, such as javascript:, are dropped.
 */
export function CaseStudyBody({ markdown }: { markdown: string }) {
  return (
    <div className="max-w-[68ch] text-[1.0625rem] leading-[1.75] text-pretty text-foreground/85 hyphens-auto [&>*:first-child]:mt-0">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </Markdown>
    </div>
  );
}
