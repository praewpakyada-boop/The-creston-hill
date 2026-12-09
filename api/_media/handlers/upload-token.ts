import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { requireAdminSession } from "../lib/auth.js";
import { getStorageMode } from "../lib/store.js";
import { MAX_VIDEO_BYTES } from "../lib/validate.js";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const storage = getStorageMode();
  if (storage.mode !== "vercel-blob") {
    return res.status(503).json({
      error: "Private Vercel Blob storage is required. Configure BLOB_READ_WRITE_TOKEN for a private store and BLOB_STORE_ACCESS=private.",
    });
  }

  const body = (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        const user = requireAdminSession(req);
        if (!user) {
          throw new Error("Owner authentication required.");
        }
        if (!pathname.startsWith("originals/") && !pathname.startsWith("variants/")) {
          throw new Error("Disallowed upload path prefix.");
        }
        return {
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/avif",
            "video/mp4",
            "video/webm",
          ],
          maximumSizeInBytes: MAX_VIDEO_BYTES,
          addRandomSuffix: false,
          allowOverwrite: true,
          tokenPayload: JSON.stringify({ uploadedBy: user.email }),
        };
      },
      onUploadCompleted: async () => {
        // Asset registration + magic-byte validation happens synchronously via /api/media/upload-complete
      },
    });

    return res.status(200).json(jsonResponse);
  } catch (err: any) {
    const code = /authentication/i.test(err?.message || "") ? 401 : 400;
    return res.status(code).json({ error: err?.message || "Could not authorise upload." });
  }
}
