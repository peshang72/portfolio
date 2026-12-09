/** A section on the page, by its top edge in pixels from the top of the screen. */
export type SectionPosition = { id: string; top: number };

/**
 * The section the Visitor is reading, for the pill nav to highlight: the last
 * one, in page order, whose top has scrolled past the probe line, or the
 * first while none has. At the bottom of the page it is the last section,
 * which may be too short ever to reach the probe.
 */
export function activeSection(
  sections: readonly SectionPosition[],
  { probe, atBottom }: { probe: number; atBottom: boolean },
) {
  if (sections.length === 0) return null;
  if (atBottom) return sections[sections.length - 1].id;
  let active = sections[0].id;
  for (const section of sections) {
    if (section.top <= probe) active = section.id;
  }
  return active;
}
