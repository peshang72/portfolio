/**
 * Turns any text into a URL-safe slug: lowercase ASCII letters and digits,
 * words joined by single dashes. Accents are dropped ("Café" → "cafe"); text
 * with no letters or digits at all gives "". Safe to use in the browser, where
 * the Project form previews the slug.
 */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
