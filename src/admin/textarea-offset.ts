"use client";

type CaretPosition = { offsetNode: Node; offset: number };

/** The styles that decide where a textarea's text falls. */
const layoutStyles = [
  "boxSizing",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariant",
  "letterSpacing",
  "wordSpacing",
  "lineHeight",
  "textIndent",
  "textTransform",
  "tabSize",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
] as const;

const px = (value: string) => parseFloat(value) || 0;

/**
 * Where the point falls in the text, found by laying the text out again in
 * an invisible copy of the textarea, over it, and searching its characters
 * in reading order for the first one after the point. Lines are told apart
 * by the line height, since a character's box is only as tall as its glyph.
 */
function offsetByMeasuring(textarea: HTMLTextAreaElement, x: number, y: number): number {
  const style = getComputedStyle(textarea);
  const rect = textarea.getBoundingClientRect();
  const scrollbar = textarea.offsetWidth - textarea.clientWidth - px(style.borderLeftWidth) - px(style.borderRightWidth);
  const mirror = document.createElement("div");
  for (const name of layoutStyles) mirror.style[name] = style[name];
  Object.assign(mirror.style, {
    position: "fixed",
    top: `${rect.top - textarea.scrollTop}px`,
    left: `${rect.left - textarea.scrollLeft}px`,
    width: `${textarea.offsetWidth - scrollbar}px`,
    borderStyle: "solid",
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    visibility: "hidden",
    pointerEvents: "none",
  });
  // One character first, to measure a line when the line height is "normal".
  const text = document.createTextNode("x");
  mirror.append(text);
  document.body.append(mirror);
  try {
    const value = textarea.value;
    const contentTop = rect.top - textarea.scrollTop + px(style.borderTopWidth) + px(style.paddingTop);
    const lineHeight = px(style.lineHeight) || mirror.clientHeight - px(style.paddingTop) - px(style.paddingBottom);
    text.data = value;
    const range = document.createRange();
    const lineAt = (top: number, bottom: number) => Math.floor(((top + bottom) / 2 - contentTop) / lineHeight);
    const pointLine = Math.floor((y - contentTop) / lineHeight);

    /** A character's line, and its box; a line break has no width, so only its line. */
    const place = (index: number): { line: number; box: DOMRect | null } => {
      if (value[index] !== "\n") {
        range.setStart(text, index);
        range.setEnd(text, index + 1);
        const box = range.getBoundingClientRect();
        return { line: lineAt(box.top, box.bottom), box };
      }
      range.setStart(text, index);
      range.setEnd(text, index);
      const caret = range.getBoundingClientRect();
      if (caret.height > 0) return { line: lineAt(caret.top, caret.bottom), box: null };
      // A browser that gives no caret box: the line break ends its line, or makes a blank one.
      if (index === 0) return { line: 0, box: null };
      const previous = place(index - 1).line;
      return { line: value[index - 1] === "\n" ? previous + 1 : previous, box: null };
    };
    const isAfterPoint = (index: number) => {
      const { line, box } = place(index);
      if (line !== pointLine) return line > pointLine;
      return !box || box.left + box.width / 2 > x;
    };

    let low = 0;
    let high = value.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (isAfterPoint(middle)) high = middle;
      else low = middle + 1;
    }
    return low;
  } finally {
    mirror.remove();
  }
}

/**
 * Where in a textarea's text a point falls, such as where a file was dropped.
 * Browsers that can say which character is under the pointer do; others,
 * like Safari, are measured.
 */
export function textareaOffsetAt(textarea: HTMLTextAreaElement, x: number, y: number): number {
  const doc = document as Document & { caretPositionFromPoint?: (x: number, y: number) => CaretPosition | null };
  const position = doc.caretPositionFromPoint?.(x, y);
  if (position?.offsetNode === textarea) return position.offset;
  return offsetByMeasuring(textarea, x, y);
}
