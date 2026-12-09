/** Where a cover sat on screen, as getBoundingClientRect gives it. */
export type CoverRect = { left: number; top: number; width: number; height: number };

/** Longer than any navigation to a prefetched page takes; older departures led nowhere. */
const handoffLifetimeMs = 1_500;

/**
 * Passes a cover's place on screen from the page a Visitor leaves to the same
 * Project's cover on the page they arrive at, for browsers without the View
 * Transitions API. A departure no arrival claims in time is forgotten: the
 * click opened a new tab, say.
 */
export function createCoverHandoffs(now: () => number = Date.now) {
  let departed: { slug: string; rect: CoverRect; at: number } | null = null;
  return {
    depart(slug: string, rect: CoverRect) {
      departed = { slug, rect, at: now() };
    },
    /** Where the arriving cover for `slug` should grow from, or null to appear in place. */
    arrive(slug: string) {
      const handoff = departed;
      if (handoff?.slug !== slug) return null;
      departed = null;
      return now() - handoff.at <= handoffLifetimeMs ? handoff.rect : null;
    },
  };
}

/** The handoffs between the pages of this browser tab. */
export const coverHandoffs = createCoverHandoffs();

/**
 * The transform, applied from the top-left corner, that puts a cover laid out
 * at `to` exactly where the cover at `from` was. Animating it back to none
 * grows the cover from the old place into the new one (a FLIP).
 */
export function flipFrom(from: CoverRect, to: CoverRect) {
  return {
    x: from.left - to.left,
    y: from.top - to.top,
    scaleX: from.width / to.width,
    scaleY: from.height / to.height,
  };
}
