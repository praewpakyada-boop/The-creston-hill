export interface ImageLoadingPolicyInput {
  priority?: boolean;
}

export interface ImageLoadingAttrs {
  loading?: "lazy";
  decoding: "async";
  fetchPriority?: "high";
}

export interface VideoLoadingPolicyInput {
  hasVideo: boolean;
  reducedMotion?: boolean;
  shouldLoad: boolean;
}

export interface VideoLoadingState {
  attachSource: boolean;
  preload: "none" | "metadata";
}

/**
 * Unified image loading attributes:
 * - Above-the-fold priority LCP imagery omits `loading="lazy"` (defaults to eager)
 *   and elevates priority with `fetchPriority="high"`.
 * - Standard below-the-fold imagery uses `loading="lazy"` alone without
 *   `fetchPriority="low"` so images load at normal priority once scrolled near.
 */
export function getImageLoadingAttrs({ priority = false }: ImageLoadingPolicyInput = {}): ImageLoadingAttrs {
  if (priority) {
    return {
      decoding: "async",
      fetchPriority: "high",
    };
  }
  return {
    loading: "lazy",
    decoding: "async",
  };
}

/**
 * Deferred video loading policy:
 * - Never fetches video bytes during initial page load (`preload="none"` and no `src`).
 * - Attaches `src` with `preload="metadata"` only once activated (intersection + post-paint
 *   idle for ambient hero videos, or modal open for film dialogs) and motion is allowed.
 */
export function getVideoLoadingState({
  hasVideo,
  reducedMotion = false,
  shouldLoad,
}: VideoLoadingPolicyInput): VideoLoadingState {
  if (!hasVideo || reducedMotion || !shouldLoad) {
    return {
      attachSource: false,
      preload: "none",
    };
  }

  return {
    attachSource: true,
    preload: "metadata",
  };
}

/**
 * Determines whether a masterplan zone overlay image should be mounted.
 * Keeping inactive overlays unmounted prevents 8 hidden PNGs from downloading on load.
 */
export function shouldMountZoneOverlay(
  shownZone: string | null,
  loadedZones: ReadonlySet<string>,
  zoneKey: string,
): boolean {
  return shownZone === zoneKey || loadedZones.has(zoneKey);
}
