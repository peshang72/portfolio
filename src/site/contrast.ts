import { isHexColour } from "@/content/profile-validation";

/** The site's dark background (--background in globals.css). */
export const backgroundColour = "#0B0D12";

/**
 * The accent colours small text (the role label, links), so it is held to
 * WCAG AA for normal text.
 */
const minimumAccentContrast = 4.5;

/** WCAG relative luminance of a six-digit hex colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio between two six-digit hex colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * How well an accent colour reads on the dark background, or null when the
 * value is not a six-digit hex colour.
 */
export function accentContrast(accent: string): { ratio: number; readable: boolean } | null {
  if (!isHexColour(accent)) return null;
  const ratio = contrastRatio(accent, backgroundColour);
  return { ratio, readable: ratio >= minimumAccentContrast };
}
