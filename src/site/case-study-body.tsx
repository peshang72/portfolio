import type { ComponentProps, ElementType } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * A Markdown element with the site's styles. react-markdown also passes the
 * syntax tree node, which must not reach the DOM.
 */
function styled<T extends "h2" | "h3" | "h4" | "p" | "a" | "ul" | "ol" | "blockquote" | "code" | "pre" | "table" | "th" | "td">(
  Tag: T,
  className: string,
) {
  return function Styled(props: ComponentProps<T> & { node?: unknown }) {
    const rest: Record<string, unknown> = { ...props };
    delete rest.node;
    const Element = Tag as ElementType;
    return <Element {...rest} className={className} />;
  };
}

const Table = styled("table", "w-full text-left text-sm");
const heading2 = styled("h2", "mt-12 text-2xl font-semibold tracking-tight");

// The Owner's headings start at ## because the title is the page's <h1>; a
// stray # is shown as an <h2> so the outline stays in order.
const components: Components = {
  h1: heading2,
  h2: heading2,
  h3: styled("h3", "mt-8 text-lg font-semibold tracking-tight"),
  h4: styled("h4", "mt-6 font-semibold"),
  p: styled("p", "mt-5 leading-7 text-foreground/85"),
  a: styled("a", "text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"),
  ul: styled("ul", "mt-5 list-disc space-y-2 pl-6 leading-7 text-foreground/85"),
  ol: styled("ol", "mt-5 list-decimal space-y-2 pl-6 leading-7 text-foreground/85"),
  blockquote: styled("blockquote", "mt-6 border-l-2 border-accent/60 pl-5 text-muted italic"),
  code: styled("code", "rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[0.9em]"),
  pre: styled(
    "pre",
    "mt-6 overflow-x-auto rounded-2xl border border-hairline bg-surface p-5 font-mono text-sm [&_code]:bg-transparent [&_code]:p-0",
  ),
  hr: () => <hr className="mt-10 border-hairline" />,
  table: (props) => (
    <div className="mt-6 overflow-x-auto">
      <Table {...props} />
    </div>
  ),
  th: styled("th", "border-b border-hairline px-3 py-2 font-medium"),
  td: styled("td", "border-b border-hairline px-3 py-2 text-foreground/85"),
  img: ({ src, alt }) =>
    typeof src === "string" ? (
      // A picture in the body may be from any site, which next/image refuses, so it loads as it is.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} loading="lazy" className="mt-6 w-full rounded-2xl border border-hairline" />
    ) : null,
};

/**
 * A Case Study's free-form body, written in Markdown (with GitHub's tables
 * and task lists). Raw HTML in it is never rendered, and unsafe links, such
 * as javascript:, are dropped.
 */
export function CaseStudyBody({ markdown }: { markdown: string }) {
  return (
    <div className="[&>*:first-child]:mt-0">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </Markdown>
    </div>
  );
}
