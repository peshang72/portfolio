import { ownerPreview, ownerPreviewMetadata } from "@/site/preview-image";

/**
 * /projects' link preview: the home page's. Kept here because /projects sets
 * its own Open Graph fields, which would otherwise drop the inherited image.
 */
export function generateImageMetadata() {
  return ownerPreviewMetadata();
}

export default function Image() {
  return ownerPreview();
}
