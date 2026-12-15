import { upload as blobClientUpload } from "@vercel/blob/client";

const DIRECT_SERVER_LIMIT_BYTES = 2.4 * 1024 * 1024; // Keep well below 4.5MB Vercel body cap after base64 expansion

function fileToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(blob);
  });
}

function loadImageMeta(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ img, width: img.naturalWidth, height: img.naturalHeight, cleanup: () => URL.revokeObjectURL(url) });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image."));
    };
    img.src = url;
  });
}

function renderResizedVariant(img, maxWidth, quality = 0.86) {
  const scale = Math.min(1, maxWidth / Math.max(1, img.naturalWidth));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob || null),
      "image/webp",
      quality,
    );
  });
}

function extractVideoMetaAndPoster(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";

    const finish = (meta) => {
      URL.revokeObjectURL(url);
      resolve(meta);
    };

    const timer = window.setTimeout(() => finish({ width: undefined, height: undefined, durationSec: undefined, posterBlob: null }), 4500);

    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(0.2, Math.max(0, (video.duration || 0) * 0.1));
      } catch {
        window.clearTimeout(timer);
        finish({ width: video.videoWidth || undefined, height: video.videoHeight || undefined, durationSec: video.duration || undefined, posterBlob: null });
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timer);
      let posterBlob = null;
      try {
        const w = Math.min(1280, video.videoWidth || 1280);
        const h = video.videoHeight ? Math.round((w / video.videoWidth) * video.videoHeight) : 720;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(video, 0, 0, w, h);
          canvas.toBlob(
            (b) => {
              posterBlob = b || null;
              finish({
                width: video.videoWidth || undefined,
                height: video.videoHeight || undefined,
                durationSec: Number.isFinite(video.duration) ? Number(video.duration.toFixed(1)) : undefined,
                posterBlob,
              });
            },
            "image/webp",
            0.82,
          );
          return;
        }
      } catch {
        // Fallback without auto-poster
      }
      finish({
        width: video.videoWidth || undefined,
        height: video.videoHeight || undefined,
        durationSec: Number.isFinite(video.duration) ? Number(video.duration.toFixed(1)) : undefined,
        posterBlob: null,
      });
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      finish({ width: undefined, height: undefined, durationSec: undefined, posterBlob: null });
    };
    video.src = url;
  });
}

function sanitizeStem(name) {
  return String(name || "media")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64) || "media";
}

/**
 * Uploads an image or video to persistent storage (Vercel Blob in preview/prod, local dev store locally).
 * - Preserves untouched native high-resolution original in protected archive.
 * - Generates responsive WebP variants (desktop 1920px, mobile 900px, thumb 420px) for images.
 * - Automatically extracts poster frame for videos.
 * - Uses direct authenticated client-to-Blob upload for large files (> 2.4 MB) up to 250 MB.
 */
export async function uploadMediaFile(file, options = {}) {
  const { storageMode = "vercel-blob", storageAccess = "private", altEn = "", altTh = "", captionEn = "", captionTh = "", onStatus } = options;
  const isVideo = file.type.startsWith("video/") || /\.(mp4|webm)$/i.test(file.name);
  const isImage = file.type.startsWith("image/") || /\.(jpe?g|png|webp|avif)$/i.test(file.name);

  if (!isVideo && !isImage) {
    throw new Error("Unsupported file type. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM.");
  }

  let width;
  let height;
  let durationSec;
  let desktopBlob = null;
  let mobileBlob = null;
  let thumbBlob = null;
  let posterBlob = null;

  if (isImage) {
    onStatus?.("Generating responsive variants…");
    try {
      const meta = await loadImageMeta(file);
      width = meta.width;
      height = meta.height;
      desktopBlob = await renderResizedVariant(meta.img, 1920, 0.88);
      mobileBlob = await renderResizedVariant(meta.img, 900, 0.84);
      thumbBlob = await renderResizedVariant(meta.img, 420, 0.78);
      meta.cleanup();
    } catch {
      // Continue and let server magic-byte validator check raw content
    }
  } else if (isVideo) {
    onStatus?.("Inspecting video & extracting poster frame…");
    const vMeta = await extractVideoMetaAndPoster(file);
    width = vMeta.width;
    height = vMeta.height;
    durationSec = vMeta.durationSec;
    posterBlob = vMeta.posterBlob;
  }

  const totalDirectBytes =
    file.size +
    (desktopBlob?.size || 0) +
    (mobileBlob?.size || 0) +
    (thumbBlob?.size || 0) +
    (posterBlob?.size || 0);

  // Path A: Direct authenticated server upload for small/medium payloads
  if (totalDirectBytes <= DIRECT_SERVER_LIMIT_BYTES || storageMode !== "vercel-blob") {
    onStatus?.("Uploading & verifying file signature…");
    const payload = {
      filename: file.name,
      dataBase64: await fileToDataUrl(file),
      desktopVariantBase64: desktopBlob ? await fileToDataUrl(desktopBlob) : undefined,
      mobileVariantBase64: mobileBlob ? await fileToDataUrl(mobileBlob) : undefined,
      thumbVariantBase64: thumbBlob ? await fileToDataUrl(thumbBlob) : undefined,
      posterBase64: posterBlob ? await fileToDataUrl(posterBlob) : undefined,
      width,
      height,
      durationSec,
      altEn,
      altTh,
      captionEn,
      captionTh,
    };

    const res = await fetch("/api/media/upload", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Upload failed (${res.status})`);
    }
    return data.asset;
  }

  // Path B: Direct authenticated client-to-Vercel-Blob upload for large high-res photos & videos (> 2.4 MB)
  const assetId = `ast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const ext = (file.name.split(".").pop() || (isVideo ? "mp4" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "");
  const stem = sanitizeStem(file.name);
  const originalPath = `originals/${assetId}-${stem}.${ext}`;

  onStatus?.("Uploading high-resolution original to protected archive…");
  await blobClientUpload(originalPath, file, {
    access: storageAccess,
    handleUploadUrl: "/api/media/upload-token",
  });

  let desktopPath;
  let mobilePath;
  let thumbPath;
  let displayPath = originalPath;

  if (isImage && desktopBlob) {
    onStatus?.("Uploading responsive desktop/mobile variants…");
    desktopPath = `variants/${assetId}/desktop.webp`;
    await blobClientUpload(desktopPath, desktopBlob, {
      access: storageAccess,
      handleUploadUrl: "/api/media/upload-token",
    });
    displayPath = desktopPath;

    if (mobileBlob) {
      mobilePath = `variants/${assetId}/mobile.webp`;
      await blobClientUpload(mobilePath, mobileBlob, {
        access: storageAccess,
        handleUploadUrl: "/api/media/upload-token",
      });
    }
    if (thumbBlob) {
      thumbPath = `variants/${assetId}/thumb.webp`;
      await blobClientUpload(thumbPath, thumbBlob, {
        access: storageAccess,
        handleUploadUrl: "/api/media/upload-token",
      });
    }
  }

  onStatus?.("Verifying binary content & saving metadata…");
  const completeRes = await fetch("/api/media/upload-complete", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      assetId,
      filename: file.name,
      size: file.size,
      originalPath,
      displayPath,
      desktopPath,
      mobilePath,
      thumbPath,
      posterBase64: posterBlob ? await fileToDataUrl(posterBlob) : undefined,
      width,
      height,
      durationSec,
      altEn,
      altTh,
      captionEn,
      captionTh,
    }),
  });
  const completeData = await completeRes.json().catch(() => ({}));
  if (!completeRes.ok) {
    throw new Error(completeData.error || `Finalization failed (${completeRes.status})`);
  }
  return completeData.asset;
}
