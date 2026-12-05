import { isHexColour } from "@/content/profile-validation";
import { defaultAccentColour } from "@/db/schema";

/**
 * The accent colour to put in the page's CSS: the Profile's when it is a
 * six-digit hex colour, otherwise the default. The value goes into a <style>
 * element, so nothing else may pass through.
 */
export function safeAccentColour(value: string | undefined): string {
  return value && isHexColour(value) ? value : defaultAccentColour;
}
