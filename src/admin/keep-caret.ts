/**
 * What two versions of the body share: how much text they start with and
 * end with alike. The changed stretch lies between, never overlapping.
 */
function alike(before: string, after: string) {
  const shorter = Math.min(before.length, after.length);
  let start = 0;
  while (start < shorter && before[start] === after[start]) start++;
  let end = 0;
  while (end < shorter - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  return { start, end };
}

/**
 * Where the caret belongs after the body changed under it, as when an upload
 * finishes while the Owner is typing elsewhere: a caret before the changed
 * stretch stays, one after it moves with the text, and one inside it goes to
 * the end of the new text.
 */
export function keepCaret(before: string, after: string, caret: number): number {
  const { start, end } = alike(before, after);
  if (caret <= start) return caret;
  if (caret >= before.length - end) return caret + after.length - before.length;
  return after.length - end;
}

/** Where the new text ends in the changed body: where typing goes on after a dropped or pasted file. */
export function endOfChange(before: string, after: string): number {
  return after.length - alike(before, after).end;
}
