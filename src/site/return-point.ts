/** Where a Visitor was on a list of Projects when they opened one's Case Study. */
type ReturnPoint = { slug: string; listHref: string; scrollY: number };

/**
 * Remembers where on a list (the home page or /projects) the Visitor opened a
 * Case Study, so its back link returns them to that list at that place.
 */
export function createReturnPoints() {
  /** The list the Case Study now open was reached from. */
  let opened: ReturnPoint | null = null;
  /** The list the Visitor is on their way back to, until it scrolls into place. */
  let returning: ReturnPoint | null = null;
  return {
    /** A card was opened: remember the list, and how far down it, the Visitor left. */
    leave(left: ReturnPoint) {
      opened = left;
      returning = null;
    },
    /** The list the Case Study for `slug` was opened from, or null if it was not opened from one. */
    listFor(slug: string) {
      return opened?.slug === slug ? opened.listHref : null;
    },
    /** The Visitor followed the Next project link from `slug` to `next`: its way back leads to the same list. */
    moveOn(slug: string, next: string) {
      if (opened?.slug === slug) opened = { ...opened, slug: next };
    },
    /** The Visitor followed the back link of the Case Study for `slug`. */
    goBack(slug: string) {
      if (opened?.slug !== slug) return;
      returning = opened;
      opened = null;
    },
    /** Where to scroll the list at `listHref` as it appears, once, or null to leave it be. */
    scrollFor(listHref: string) {
      if (returning?.listHref !== listHref) return null;
      const { scrollY } = returning;
      returning = null;
      return scrollY;
    },
  };
}

/** The return points of this browser tab. Read only in the browser: the server has no Visitor to follow. */
export const returnPoints = createReturnPoints();
