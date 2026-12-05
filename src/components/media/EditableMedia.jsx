import { useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ImagePlus, Pencil, Eye, Check, X, ExternalLink } from "lucide-react";
import { useMedia } from "@/context/MediaContext";
import { useLanguage } from "@/context/LanguageContext";
import { SLOTS_BY_ID, GALLERIES_BY_ID } from "@/data/mediaSlots";
import Img from "@/components/Img";

/**
 * Computes optional CSS crop transform if the owner applied a non-default zoom/crop box,
 * preserving natural aspect ratios with zero image distortion.
 */
export function buildCropStyle(resolved) {
  const style = { objectPosition: resolved.objectPosition || "50% 50%" };
  if (resolved.crop && Number(resolved.crop.zoom) > 1.01) {
    style.transform = `scale(${Number(resolved.crop.zoom).toFixed(2)})`;
    style.transformOrigin = resolved.objectPosition || "50% 50%";
  }
  if (resolved.grade && typeof resolved.grade === "object") {
    const b = Number(resolved.grade.brightness ?? 100);
    const c = Number(resolved.grade.contrast ?? 100);
    const s = Number(resolved.grade.saturate ?? 100);
    const sep = Number(resolved.grade.sepia ?? 0);
    const g = Number(resolved.grade.grayscale ?? 0);
    if (b !== 100 || c !== 100 || s !== 100 || sep !== 0 || g !== 0) {
      style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) sepia(${sep}%) grayscale(${g}%)`;
    }
  }
  return style;
}

/**
 * Discreet Visual Edit overlay button rendered ONLY for server-authenticated owners
 * in Visual Editing Mode. Zero DOM footprint for anonymous public visitors.
 */
export function VisualSlotBadge({ slotId, isGallery = false, empty = false, position = "top-right" }) {
  const { visualEditMode } = useMedia();
  if (!visualEditMode) return null;

  const meta = isGallery ? GALLERIES_BY_ID[slotId] : SLOTS_BY_ID[slotId];
  const label = empty ? "Add Media" : isGallery ? "Edit Gallery" : "Replace Media";
  const posCls =
    position === "center"
      ? "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      : position === "bottom-right"
        ? "bottom-3 right-3"
        : "right-3 top-3";

  return (
    <Link
      to={`/admin/media?${isGallery ? "gallery" : "slot"}=${encodeURIComponent(slotId)}`}
      onClick={(e) => e.stopPropagation()}
      data-testid={`visual-edit-${slotId}`}
      title={meta?.label || slotId}
      className={`absolute ${posCls} z-30 inline-flex items-center gap-2 border border-[#C4AD8A]/70 bg-[#4A3B34]/92 px-3.5 py-2 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] shadow-md backdrop-blur-sm transition-colors hover:bg-[#5D4B43]`}
    >
      {empty ? <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" /> : <Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>{label}</span>
    </Link>
  );
}

/**
 * Refined architectural placeholder shown ONLY in authenticated Visual Editing Mode
 * when an editorial slot is explicitly left empty by the owner.
 */
export function EmptySlotAdminPlaceholder({ slotId, isGallery = false, className = "aspect-[16/10]" }) {
  const { visualEditMode } = useMedia();
  if (!visualEditMode) return null;
  const meta = isGallery ? GALLERIES_BY_ID[slotId] : SLOTS_BY_ID[slotId];
  const acceptsVideo = meta?.acceptedKinds?.includes("video");

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center border border-dashed border-[#A49386] bg-[#EFE7DC] p-8 text-center ${className}`}
      data-testid={`empty-slot-placeholder-${slotId}`}
    >
      <ImagePlus className="h-6 w-6 text-[#625D58]" strokeWidth={1.35} aria-hidden="true" />
      <p className="mt-3 font-editorial-sans text-[11px] uppercase tracking-[0.2em] text-[#625D58]">
        {meta?.label || slotId}
      </p>
      <p className="mt-1 font-display text-[20px] font-light text-[#4A3B34]">
        {acceptsVideo ? "Add Image / Add Video" : "Add Image"}
      </p>
      <Link
        to={`/admin/media?${isGallery ? "gallery" : "slot"}=${encodeURIComponent(slotId)}`}
        className="mt-4 inline-flex items-center gap-2 border border-[#4A3B34] bg-[#4A3B34] px-5 py-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43]"
      >
        <span>{isGallery ? "Add Gallery Media" : acceptsVideo ? "Add Image / Video" : "Add Image"}</span>
      </Link>
    </div>
  );
}

/**
 * Renders either an editorial Image or accessible Video for any registered media slot,
 * respecting focal point, crop zoom, reduced-motion video fallback, and empty states.
 */
export function EditableMediaElement({
  slotId,
  fallbackSrc,
  fallbackAlt,
  fallbackPoster,
  fallbackPosition,
  className = "h-full w-full object-cover",
  priority = false,
  sizes = "100vw",
  showBadge = true,
  badgePosition = "top-right",
}) {
  const { lang } = useLanguage();
  const { resolveSlot, visualEditMode } = useMedia();
  const reduce = useReducedMotion();

  const resolved = resolveSlot(slotId, lang, {
    src: fallbackSrc,
    alt: fallbackAlt,
    poster: fallbackPoster,
    objectPosition: fallbackPosition,
  });

  if (resolved.empty || !resolved.src) {
    if (visualEditMode) {
      return <EmptySlotAdminPlaceholder slotId={slotId} className="h-full min-h-[240px] w-full" />;
    }
    return null;
  }

  const mediaStyle = buildCropStyle(resolved);

  return (
    <>
      {resolved.kind === "video" ? (
        reduce && resolved.poster ? (
          <img
            src={resolved.poster}
            alt={resolved.alt || fallbackAlt || ""}
            style={mediaStyle}
            className={className}
            data-media-slot={slotId}
          />
        ) : (
          <video
            key={resolved.src}
            src={resolved.src}
            autoPlay={!reduce}
            muted
            loop
            playsInline
            controls={Boolean(reduce)}
            preload="auto"
            poster={resolved.poster || undefined}
            aria-label={resolved.alt || fallbackAlt || ""}
            onLoadedMetadata={(e) => {
              if (typeof resolved.playbackRate === "number") {
                e.currentTarget.playbackRate = resolved.playbackRate;
              }
            }}
            onCanPlay={(e) => {
              const v = e.currentTarget;
              if (typeof resolved.playbackRate === "number") {
                v.playbackRate = resolved.playbackRate;
              }
              if (!reduce && v.paused) {
                v.muted = true;
                v.play().catch(() => {});
              }
            }}
            onPlay={(e) => {
              if (typeof resolved.playbackRate === "number") {
                e.currentTarget.playbackRate = resolved.playbackRate;
              }
            }}
            style={mediaStyle}
            className={className}
            data-media-slot={slotId}
          />
        )
      ) : (
        <Img
          src={resolved.src}
          alt={resolved.alt || fallbackAlt || ""}
          priority={priority}
          sizes={sizes}
          style={mediaStyle}
          className={className}
          data-media-slot={slotId}
        />
      )}
      {showBadge && <VisualSlotBadge slotId={slotId} position={badgePosition} />}
    </>
  );
}

/**
 * Floating quiet editorial toolbar displayed ONLY to authenticated owners when
 * previewing draft changes or browsing in Visual Editing Mode. Never mounted for public visitors.
 */
export function VisualEditFloatingBar() {
  const { isAdmin, visualEditMode, previewDraft, exitVisualMode, refreshMedia } = useMedia();
  const [publishing, setPublishing] = useState(false);
  const [msg, setMsg] = useState("");

  if (!isAdmin || (!visualEditMode && !previewDraft)) return null;

  const handleQuickPublish = async () => {
    setPublishing(true);
    setMsg("");
    try {
      const res = await fetch("/api/media/state", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish", note: "Published from Visual Editing Mode" }),
      });
      if (res.ok) {
        setMsg("Published");
        await refreshMedia();
      } else {
        const d = await res.json().catch(() => ({}));
        setMsg(d.error || "Failed");
      }
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div
      data-testid="visual-edit-floating-bar"
      className="fixed bottom-5 right-5 z-[80] flex flex-wrap items-center gap-2.5 border border-[#C4AD8A]/50 bg-[#4A3B34] px-4 py-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#F7F2EA] shadow-xl"
    >
      <span className="inline-flex items-center gap-1.5 text-[#C4AD8A]">
        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{visualEditMode ? "Visual Edit Mode (Draft)" : "Draft Preview"}</span>
      </span>
      <span aria-hidden="true" className="h-3.5 w-px bg-[#F7F2EA]/25" />
      <Link
        to="/admin/media"
        className="inline-flex items-center gap-1 text-[#F7F2EA] transition-opacity hover:opacity-80"
      >
        <span>Media Manager</span>
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
      </Link>
      <button
        type="button"
        disabled={publishing}
        onClick={handleQuickPublish}
        className="inline-flex items-center gap-1 border border-[#C4AD8A] bg-[#5D4B43] px-3 py-1 text-[#F7F2EA] transition-colors hover:bg-[#C4AD8A] hover:text-[#4A3B34] disabled:opacity-50"
      >
        <Check className="h-3 w-3" aria-hidden="true" />
        <span>{publishing ? "Publishing…" : msg || "Publish"}</span>
      </button>
      <button
        type="button"
        onClick={exitVisualMode}
        aria-label="Exit edit mode"
        className="inline-flex items-center gap-1 px-1.5 py-1 text-[#F7F2EA]/75 hover:text-[#F7F2EA]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
