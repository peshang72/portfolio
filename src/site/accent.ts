import { defaultAccentColour } from "@/db/schema";

const hexColour = /^#[0-9a-f]{6}$/i;

/**
 * The accent colour to put in the page's CSS: the Profile's when it is a
 * six-digit hex colour, otherwise the default. The value goes into a <style>
 * element, so nothing else may pass through.
 */
export function safeAccentColour(value: string | undefined): string {
  return value && hexColour.test(value) ? value : defaultAccentColour;
}
