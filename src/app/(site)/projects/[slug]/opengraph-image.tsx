import { caseStudyPreview, caseStudyPreviewMetadata } from "@/site/preview-image";

/** A Case Study's link preview: its Project's title beside its cover. Drafts have none. */
export function generateImageMetadata({ params }: { params: { slug: string } }) {
  return caseStudyPreviewMetadata(params.slug);
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return caseStudyPreview((await params).slug);
}
