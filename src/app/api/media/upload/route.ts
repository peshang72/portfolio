import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { currentSession, isOwner } from "@/auth/owner-session";
import { uploadTokenLimits } from "@/media/upload-rules";

class UploadRefused extends Error {}

/**
 * Hands the browser a short-lived token to upload one file straight to Vercel
 * Blob, which keeps large files off this server. Only the Owner gets one, and
 * the token itself limits the file's type and size, so Vercel Blob refuses
 * anything else and nothing is stored.
 *
 * No upload-completed callback is registered, so Vercel never calls this
 * route itself: every request must come from the Owner.
 */
export async function POST(request: Request): Promise<Response> {
  if (!isOwner(await currentSession())) {
    return Response.json({ error: "Only the Owner can upload files." }, { status: 403 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error('Uploads are not set up: set BLOB_READ_WRITE_TOKEN in .env (see "Uploading files" in README.md).');
    return Response.json({ error: "Uploads are not set up." }, { status: 500 });
  }
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const token = uploadTokenLimits(pathname, clientPayload);
        if (!token.ok) throw new UploadRefused(token.message);
        return token.limits;
      },
    });
    return Response.json(result);
  } catch (error) {
    if (error instanceof UploadRefused) return Response.json({ error: error.message }, { status: 400 });
    throw error;
  }
}
