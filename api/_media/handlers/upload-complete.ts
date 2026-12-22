import crypto from "node:crypto";
import { get } from "@vercel/blob";
import { requireAdminSession } from "../lib/auth.js";
import { detectMagicBytes, sanitizeFilename, validateFileSize } from "../lib/validate.js";
import {
  appendAudit,
  canWriteMediaBinaries,
  PREVIEW_UPLOAD_ERROR,
  buildPublicAssetUrls,
  deleteBinaryObjects,
  getStorageMode,
  isBinaryMediaPath,
  isOriginalPath,
  mediaBlobToken,
  putBinaryObject,
  readStoreState,
  writeStoreState,
  type MediaAssetRecord,
} from "../lib/store.js";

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
  if (storage.mode !== "vercel-blob") {
    return res.status(503).json({ error: "Vercel Blob storage not configured." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const originalPath = String(body.originalPath || "");
    const displayPath = String(body.displayPath || originalPath);
    if (!isOriginalPath(originalPath)) {
      return res.status(400).json({ error: "Invalid original pathname." });
    }
    // Every caller-supplied path must be the original itself or a variants/ object.
    // Validated before any storage read or deletion.
    for (const p of [displayPath, body.desktopPath, body.mobilePath, body.thumbPath]) {
      if (p === undefined || p === null || p === "") continue;
      if (typeof p !== "string" || (p !== originalPath && !isBinaryMediaPath(p))) {
        return res.status(400).json({ error: "Invalid media variant pathname." });
      }
    }

    // Read header bytes directly from Vercel Blob to verify actual binary file magic bytes
    const blobRes = await get(originalPath, { access: storage.access, token: mediaBlobToken(), useCache: false });
    if (!blobRes || blobRes.statusCode !== 200 || !blobRes.stream) {
      return res.status(404).json({ error: "Uploaded object not found in storage." });
    }

    const reader = blobRes.stream.getReader();
    const chunks: Uint8Array[] = [];
    let readBytes = 0;
    while (readBytes < 64) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      readBytes += value.byteLength;
    }
    await reader.cancel().catch(() => {});

    const headBuf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
    const detected = detectMagicBytes(headBuf);
    const totalSize = blobRes.blob.size || Number(body.size || 0);

    if (!detected.ok) {
      // Immediately quarantine/delete spoofed or malicious payload
      await deleteBinaryObjects([
        originalPath,
        displayPath,
        body.desktopPath || "",
        body.mobilePath || "",
        body.thumbPath || "",
      ]);
      return res.status(400).json({ error: `Rejected invalid file content: ${detected.error}` });
    }

    const sizeErr = validateFileSize(detected.kind, totalSize);
    if (sizeErr) {
      await deleteBinaryObjects([originalPath, displayPath]);
      return res.status(413).json({ error: sizeErr });
    }

    const assetId = String(body.assetId || `ast-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`);
    const safeName = sanitizeFilename(body.filename || "media", detected.extension);

    const variants: MediaAssetRecord["variants"] = {
      display: displayPath,
      desktop: body.desktopPath || undefined,
      mobile: body.mobilePath || undefined,
      thumb: body.thumbPath || undefined,
    };

    if (body.posterBase64 && typeof body.posterBase64 === "string") {
      const comma = body.posterBase64.indexOf(",");
      const pBuf = Buffer.from(comma !== -1 ? body.posterBase64.slice(comma + 1) : body.posterBase64, "base64");
      const pDet = detectMagicBytes(pBuf);
      if (pDet.ok && pDet.kind === "image") {
        const pPath = `variants/${assetId}/poster.${pDet.extension}`;
        await putBinaryObject(pPath, pBuf, pDet.detectedMime);
        variants.poster = pPath;
        if (!variants.thumb) variants.thumb = pPath;
      }
    }

    const record: MediaAssetRecord = {
      id: assetId,
      kind: detected.kind,
      filename: safeName,
      mime: detected.detectedMime,
      size: totalSize,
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
      "library.upload.direct",
      assetId,
      `Verified & archived ${record.kind} ${safeName} (${(totalSize / (1024 * 1024)).toFixed(2)} MB)`,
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
    return res.status(500).json({ error: err?.message || "Failed to finalize upload." });
  }
}
