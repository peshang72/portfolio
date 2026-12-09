/** How long after one word of the hero text the next starts to reveal. */
const stagger = 60;

/** The longest the hero text takes to start revealing, first word to last: a long text is drawn closer together. */
const longestSpread = 900;

/** One word of the hero text, and how many milliseconds after load it starts to reveal. */
export type HeroStep = { word: string; delay: number };

/** The hero text, word by word, each revealing a moment after the last, the first at `start`. */
export function heroSteps(text: string, start: number): HeroStep[] {
  const words = text.split(/\s+/).filter(Boolean);
  const gap = Math.min(stagger, longestSpread / Math.max(words.length - 1, 1));
  return words.map((word, index) => ({ word, delay: Math.round(start + index * gap) }));
}
