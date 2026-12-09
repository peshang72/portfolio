import { ownerPreview, ownerPreviewMetadata } from "@/site/preview-image";

/** The home page's link preview: the Owner's name and role. */
export function generateImageMetadata() {
  return ownerPreviewMetadata();
}

export default function Image() {
  return ownerPreview();
}
