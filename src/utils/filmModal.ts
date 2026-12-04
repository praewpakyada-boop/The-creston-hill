export interface FilmModalPlaybackInput {
  open: boolean;
  reducedMotion: boolean;
  userRequestedPlay?: boolean;
}

export interface FilmModalPlaybackState {
  attachSource: boolean;
  shouldAutoplay: boolean;
  preload: "none" | "metadata" | "auto";
  showManualPlayOverlay: boolean;
}

export interface FilmFrameSize {
  width: number;
  height: number;
  aspectRatio: number;
}

/**
 * Pure playback state resolver for the estate film modal:
 * - Zero network bytes fetched while the modal is closed (`attachSource: false`, `preload: "none"`).
 * - When open and motion is permitted, attaches source and autoplays (muted, loop, playsInline).
 * - When `prefers-reduced-motion: reduce` is active, opens calmly on the poster frame with no
 *   automatic playback until the visitor explicitly presses Play.
 */
export function getFilmModalPlaybackState({
  open,
  reducedMotion,
  userRequestedPlay = false,
}: FilmModalPlaybackInput): FilmModalPlaybackState {
  if (!open) {
    return {
      attachSource: false,
      shouldAutoplay: false,
      preload: "none",
      showManualPlayOverlay: false,
    };
  }

  if (reducedMotion && !userRequestedPlay) {
    return {
      attachSource: true,
      shouldAutoplay: false,
      preload: "metadata",
      showManualPlayOverlay: true,
    };
  }

  return {
    attachSource: true,
    shouldAutoplay: true,
    preload: "auto",
    showManualPlayOverlay: false,
  };
}

/**
 * Computes the fitted 16:9 cinema frame dimensions inside a modal shell
 * so the video maintains its native aspect ratio without overflowing
 * desktop or mobile viewports.
 */
export function computeFilmFrameSize(
  viewportWidth: number,
  viewportHeight: number,
  aspectRatio = 16 / 9,
  chromeHeight = 148,
  maxWidth = 1152,
): FilmFrameSize {
  const safeWidth = Math.max(240, Math.min(viewportWidth * 0.94, maxWidth));
  const safeHeight = Math.max(160, viewportHeight * 0.9 - chromeHeight);

  const widthLimitedHeight = safeWidth / aspectRatio;
  if (widthLimitedHeight <= safeHeight) {
    return {
      width: Math.round(safeWidth),
      height: Math.round(widthLimitedHeight),
      aspectRatio,
    };
  }

  const heightLimitedWidth = safeHeight * aspectRatio;
  return {
    width: Math.round(heightLimitedWidth),
    height: Math.round(safeHeight),
    aspectRatio,
  };
}
