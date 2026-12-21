import crypto from "node:crypto";
import { requireAdminSession } from "../lib/auth.js";
import { detectMagicBytes, sanitizeFilename, validateFileSize } from "../lib/validate.js";
import {
  appendAudit,
  canWriteMediaBinaries,
  PREVIEW_UPLOAD_ERROR,
  buildPublicAssetUrls,
  getStorageMode,
  putBinaryObject,
  readStoreState,
  writeStoreState,
  type MediaAssetRecord,
} from "../lib/store.js";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4.4mb",
    },
  },
};

function decodeBase64Payload(raw: string): Buffer {
  const commaIdx = raw.indexOf(",");
  const b64 = commaIdx !== -1 ? raw.slice(commaIdx + 1) : raw;
  return Buffer.from(b64, "base64");
}

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const user = await requireAdminSession(req);
  if (!user) {
    return res.status(401).json({ error: "Owner authentication required." });
  }
  if (!canWriteMediaBinaries()) {
    return res.status(403).json({ error: PREVIEW_UPLOAD_ERROR });
  }
  const storage = getStorageMode();
  if (storage.mode === "unconfigured") {
    return res.status(503).json({ error: "Persistent storage (BLOB_READ_WRITE_TOKEN) is not configured." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    if (!body.dataBase64 || typeof body.dataBase64 !== "string") {
      return res.status(400).json({ error: "Missing file data." });
    }

    const originalBuf = decodeBase64Payload(body.dataBase64);
    const detected = detectMagicBytes(originalBuf);
    if (!detected.ok) {
      return res.status(400).json({ error: detected.error });
    }

    const sizeErr = validateFileSize(detected.kind, originalBuf.byteLength);
    if (sizeErr) {
      return res.status(413).json({ error: sizeErr });
    }

    const assetId = `ast-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
    const safeName = sanitizeFilename(body.filename || "media", detected.extension);
    const originalPath = `originals/${assetId}-${safeName}`;

    // Store untouched native high-resolution original in protected archive
    await putBinaryObject(originalPath, originalBuf, detected.detectedMime);

    const variants: MediaAssetRecord["variants"] = {
      display: originalPath,
    };

    // For images, optionally store validated responsive WebP/JPEG variants generated during upload
    if (detected.kind === "image") {
      const variantInputs: Array<["desktop" | "mobile" | "thumb", string | undefined]> = [
        ["desktop", body.desktopVariantBase64],
        ["mobile", body.mobileVariantBase64],
        ["thumb", body.thumbVariantBase64],
      ];
      for (const [key, b64] of variantInputs) {
        if (!b64 || typeof b64 !== "string") continue;
        const vBuf = decodeBase64Payload(b64);
        const vDet = detectMagicBytes(vBuf);
        if (!vDet.ok || vDet.kind !== "image") continue;
        const vPath = `variants/${assetId}/${key}.${vDet.extension}`;
        await putBinaryObject(vPath, vBuf, vDet.detectedMime);
        variants[key] = vPath;
      }
      if (variants.desktop) {
        variants.display = variants.desktop;
      } else {
        // Also mirror a display copy so published delivery never exposes the original archive path directly
        const dPath = `variants/${assetId}/display.${detected.extension}`;
        await putBinaryObject(dPath, originalBuf, detected.detectedMime);
        variants.display = dPath;
      }
    } else if (detected.kind === "video") {
      const dPath = `variants/${assetId}/video.${detected.extension}`;
      await putBinaryObject(dPath, originalBuf, detected.detectedMime);
      variants.display = dPath;
      if (body.posterBase64 && typeof body.posterBase64 === "string") {
        const pBuf = decodeBase64Payload(body.posterBase64);
        const pDet = detectMagicBytes(pBuf);
        if (pDet.ok && pDet.kind === "image") {
          const pPath = `variants/${assetId}/poster.${pDet.extension}`;
          await putBinaryObject(pPath, pBuf, pDet.detectedMime);
          variants.poster = pPath;
          variants.thumb = pPath;
        }
      }
    }

    const record: MediaAssetRecord = {
      id: assetId,
      kind: detected.kind,
      filename: safeName,
      mime: detected.detectedMime,
      size: originalBuf.byteLength,
      width: Number.isFinite(Number(body.width)) ? Number(body.width) : undefined,
      height: Number.isFinite(Number(body.height)) ? Number(body.height) : undefined,
      durationSec: Number.isFinite(Number(body.durationSec)) ? Number(body.durationSec) : undefined,
      originalPath,
      variants,
      defaultAlt: {
        en: String(body.altEn || "").trim(),
        th: String(body.altTh || "").trim(),
      },
      defaultCaption: {
        en: String(body.captionEn || "").trim(),
        th: String(body.captionTh || "").trim(),
      },
      tags: Array.isArray(body.tags) ? body.tags.map((x: any) => String(x).trim()).filter(Boolean).slice(0, 12) : [],
      uploadedBy: user.email,
      createdAt: new Date().toISOString(),
    };

    const state = await readStoreState();
    state.library.unshift(record);
    appendAudit(
      state,
      user.email,
      "library.upload",
      assetId,
      `Uploaded ${record.kind} ${safeName} (${Math.round(record.size / 1024)} KB)`,
    );
    await writeStoreState(state);

    return res.status(200).json({
      ok: true,
      asset: {
        ...buildPublicAssetUrls(record, true),
        uploadedBy: record.uploadedBy,
        usage: { publishedSlots: [], draftSlots: [] },
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Upload failed." });
  }
}
