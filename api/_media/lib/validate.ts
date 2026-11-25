export type MediaKind = "image" | "video";

export interface ValidatedMediaFile {
  ok: true;
  kind: MediaKind;
  detectedMime: string;
  extension: string;
}

export interface InvalidMediaFile {
  ok: false;
  error: string;
}

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
]);

export const MAX_IMAGE_BYTES = 35 * 1024 * 1024; // 35 MB native high-res photography
export const MAX_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB HD video

/**
 * Inspects actual binary magic bytes (file header signature) to prevent spoofed
 * MIME types, SVG/HTML script injection, or executable payloads.
 */
export function detectMagicBytes(buf: Uint8Array): ValidatedMediaFile | InvalidMediaFile {
  if (!buf || buf.length < 12) {
    return { ok: false, error: "File is too small or corrupted." };
  }

  // Block SVG / XML / HTML text payloads explicitly
  const asciiPrefix = Buffer.from(buf.slice(0, Math.min(64, buf.length)))
    .toString("utf8")
    .trimStart()
    .toLowerCase();
  if (
    asciiPrefix.startsWith("<svg") ||
    asciiPrefix.startsWith("<?xml") ||
    asciiPrefix.startsWith("<!doctype") ||
    asciiPrefix.startsWith("<html") ||
    asciiPrefix.startsWith("<script")
  ) {
    return { ok: false, error: "SVG, HTML, and script payloads are not permitted." };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ok: true, kind: "image", detectedMime: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ok: true, kind: "image", detectedMime: "image/png", extension: "png" };
  }

  // WebP: RIFF .... WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ok: true, kind: "image", detectedMime: "image/webp", extension: "webp" };
  }

  // WebM / EBML: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { ok: true, kind: "video", detectedMime: "video/webm", extension: "webm" };
  }

  // ISO BMFF (AVIF or MP4): bytes 4..7 === "ftyp"
  if (buf[4] === 0x66 && buf[5] === 0x74 && buf[6] === 0x79 && buf[7] === 0x70) {
    const brand = Buffer.from(buf.slice(8, 12)).toString("ascii");
    const compat = Buffer.from(buf.slice(8, Math.min(32, buf.length))).toString("ascii");
    if (brand === "avif" || brand === "avis" || compat.includes("avif") || compat.includes("avis")) {
      return { ok: true, kind: "image", detectedMime: "image/avif", extension: "avif" };
    }
    // MP4 / QuickTime compatible brands
    const mp4Brands = ["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "M4A ", "qt  ", "dash", "msdh"];
    if (mp4Brands.some((b) => brand === b || compat.includes(b))) {
      return { ok: true, kind: "video", detectedMime: "video/mp4", extension: "mp4" };
    }
  }

  return {
    ok: false,
    error: "Unsupported or invalid file content. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM.",
  };
}

export function validateFileSize(kind: MediaKind, byteLength: number): string | null {
  if (!Number.isFinite(byteLength) || byteLength <= 0) {
    return "File cannot be empty.";
  }
  const max = kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (byteLength > max) {
    return `${kind === "video" ? "Video" : "Image"} exceeds maximum size of ${Math.round(max / (1024 * 1024))} MB.`;
  }
  return null;
}

export function sanitizeFilename(raw: string, fallbackExt: string): string {
  const base = String(raw || "asset")
    .replace(/[/\\]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  const stem = base.replace(/\.[a-zA-Z0-9]+$/, "") || "media";
  return `${stem}.${fallbackExt}`;
}
