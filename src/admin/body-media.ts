// Pictures and videos dropped or pasted into a Case Study's body. The file
// uploads in the background while a placeholder holds its place in the text,
// so the Owner can keep typing; the placeholder then becomes a Markdown image.
// A video is written the same way, and the body shows it as a video by its address.

/** The file's name without its extension, safe inside a Markdown image's [description]. */
function describe(fileName: string): string {
  const name = fileName.includes(".") ? fileName.slice(0, fileName.lastIndexOf(".")) : fileName;
  return name.replace(/[[\]\\\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Puts a block at a position in the text, with a blank line on each side that has text. */
function insertBlock(text: string, at: number, block: string): string {
  // Spaces at the split would start or end a line, so they go.
  const before = text.slice(0, at).replace(/[ \t]+$/, "");
  const after = text.slice(at).replace(/^[ \t]+/, "");
  const lead = before === "" ? "" : "\n".repeat(Math.max(0, 2 - (before.match(/\n*$/)?.[0].length ?? 0)));
  const trail = after === "" ? "" : "\n".repeat(Math.max(0, 2 - (after.match(/^\n*/)?.[0].length ?? 0)));
  return `${before}${lead}${block}${trail}${after}`;
}

/**
 * The text holding an upload's place. The id tells apart uploads running at
 * once, even of the same file. Its address has a made-up scheme, which the
 * body drops as unsafe, so the preview shows nothing rather than a broken picture.
 */
export function placeholderFor(id: number, fileName: string): string {
  return `![Uploading ${describe(fileName)}…](uploading:${id})`;
}

/** Starts an upload in the body: puts its placeholder at the position, on its own lines. */
export function startUpload(body: string, at: number, id: number, fileName: string) {
  const placeholder = placeholderFor(id, fileName);
  return { body: insertBlock(body, at, placeholder), placeholder };
}

/**
 * Finishes an upload: its placeholder becomes the uploaded file, wherever the
 * Owner's typing has moved it, or is taken out when the upload failed (url null).
 */
export function finishUpload(body: string, placeholder: string, url: string | null): string {
  const at = body.indexOf(placeholder);
  if (at === -1) return body;
  if (url === null) {
    // The blank lines that set it apart go too, leaving one between the text either side.
    const before = body.slice(0, at).replace(/\n+$/, "");
    const after = body.slice(at + placeholder.length).replace(/^\n+/, "");
    return before && after ? `${before}\n\n${after}` : before + after;
  }
  const alt = /^!\[Uploading (.*)…\]/.exec(placeholder)?.[1] ?? "";
  return body.replace(placeholder, () => `![${alt}](${url})`);
}
