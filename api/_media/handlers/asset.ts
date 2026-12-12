import { Readable } from "node:stream";
import { requireAdminSession } from "../lib/auth.js";
import {
  collectReferencedAssetIds,
  readBinaryObject,
  readStoreState,
} from "../lib/store.js";

export default async function handler(req: any, res: any) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const assetId = String(req.query?.id || "").trim();
  const variant = String(req.query?.v || "display").trim();
  if (!assetId) {
    return res.status(400).json({ error: "Missing asset id." });
  }

  const state = await readStoreState();
  const asset = state.library.find((a) => a.id === assetId);
  if (!asset) {
    return res.status(404).json({ error: "Asset not found." });
  }

  const publishedIds = collectReferencedAssetIds(state.published);
  const isPublished = publishedIds.has(asset.id);
  const wantsOriginalArchive = variant === "original";

  // Security Policy (§07):
  // - Original protected archives (v=original) ALWAYS require owner authentication.
  // - Unpublished drafts / unassigned library items ALWAYS require owner authentication.
  if (wantsOriginalArchive || !isPublished) {
    const user = await requireAdminSession(req);
    if (!user) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(401).json({ error: "Protected asset requires owner authentication." });
    }
  }

  let targetPath = asset.variants.display || asset.originalPath;
  if (variant === "original") targetPath = asset.originalPath;
  else if (variant === "desktop" && asset.variants.desktop) targetPath = asset.variants.desktop;
  else if (variant === "mobile" && asset.variants.mobile) targetPath = asset.variants.mobile;
  else if (variant === "thumb" && asset.variants.thumb) targetPath = asset.variants.thumb;
  else if (variant === "poster" && asset.variants.poster) targetPath = asset.variants.poster;

  const obj = await readBinaryObject(targetPath);
  if (!obj) {
    return res.status(404).json({ error: "Stored media object not found." });
  }

  res.setHeader("Content-Type", obj.contentType || asset.mime);
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Cache-Control",
    isPublished && !wantsOriginalArchive
      ? "public, max-age=31536000, immutable"
      : "private, no-store",
  );

  if (wantsOriginalArchive) {
    res.setHeader("Content-Disposition", `inline; filename="${asset.filename}"`);
  }

  // Handle byte-range streaming for smooth HTML5 video playback
  const rangeHeader = typeof req.headers?.range === "string" ? req.headers.range : "";
  if (rangeHeader && obj.buffer) {
    const total = obj.buffer.length;
    const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(total - 1, parseInt(match[2], 10)) : total - 1;
      if (start >= total || start > end) {
        res.setHeader("Content-Range", `bytes */${total}`);
        return res.status(416).end();
      }
      const chunk = obj.buffer.subarray(start, end + 1);
      res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
      res.setHeader("Content-Length", String(chunk.length));
      if (req.method === "HEAD") return res.status(206).end();
      return res.status(206).send(chunk);
    }
  }

  if (obj.buffer) {
    res.setHeader("Content-Length", String(obj.buffer.length));
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).send(obj.buffer);
  }

  if (obj.stream) {
    if (obj.size) res.setHeader("Content-Length", String(obj.size));
    if (req.method === "HEAD") return res.status(200).end();
    // If video range requested against Vercel Blob stream, buffer cleanly if <= 10MB or stream full
    if (rangeHeader && obj.size && obj.size <= 15 * 1024 * 1024) {
      const fullBuf = Buffer.from(await new Response(obj.stream).arrayBuffer());
      const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(fullBuf.length - 1, parseInt(match[2], 10)) : fullBuf.length - 1;
        const chunk = fullBuf.subarray(start, end + 1);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${fullBuf.length}`);
        res.setHeader("Content-Length", String(chunk.length));
        return res.status(206).send(chunk);
      }
    }
    res.status(200);
    const nodeStream = Readable.fromWeb(obj.stream as any);
    nodeStream.pipe(res);
    return;
  }

  return res.status(404).end();
}
