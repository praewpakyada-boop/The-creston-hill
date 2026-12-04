import test from "node:test";
import assert from "node:assert/strict";
import { computeFilmFrameSize, getFilmModalPlaybackState } from "./filmModal";

test("getFilmModalPlaybackState defers video bytes while modal is closed", () => {
  assert.deepEqual(
    getFilmModalPlaybackState({ open: false, reducedMotion: false }),
    {
      attachSource: false,
      shouldAutoplay: false,
      preload: "none",
      showManualPlayOverlay: false,
    },
  );
});

test("getFilmModalPlaybackState enables autoplay when open and motion is permitted", () => {
  assert.deepEqual(
    getFilmModalPlaybackState({ open: true, reducedMotion: false }),
    {
      attachSource: true,
      shouldAutoplay: true,
      preload: "auto",
      showManualPlayOverlay: false,
    },
  );
});

test("getFilmModalPlaybackState suppresses autoplay under reduced motion until manually triggered", () => {
  assert.deepEqual(
    getFilmModalPlaybackState({ open: true, reducedMotion: true, userRequestedPlay: false }),
    {
      attachSource: true,
      shouldAutoplay: false,
      preload: "metadata",
      showManualPlayOverlay: true,
    },
  );

  assert.deepEqual(
    getFilmModalPlaybackState({ open: true, reducedMotion: true, userRequestedPlay: true }),
    {
      attachSource: true,
      shouldAutoplay: true,
      preload: "auto",
      showManualPlayOverlay: false,
    },
  );
});

test("computeFilmFrameSize maintains 16:9 aspect ratio and fits desktop, laptop, and mobile viewports", () => {
  const desktop = computeFilmFrameSize(1440, 900);
  assert.ok(desktop.width <= 1152 && desktop.height <= 900 * 0.9 - 148 + 1);
  assert.ok(Math.abs(desktop.width / desktop.height - 16 / 9) < 0.02);

  const mobilePortrait = computeFilmFrameSize(390, 844);
  assert.ok(mobilePortrait.width <= 390 * 0.94 + 1);
  assert.ok(Math.abs(mobilePortrait.width / mobilePortrait.height - 16 / 9) < 0.02);

  const mobileLandscape = computeFilmFrameSize(844, 390);
  assert.ok(mobileLandscape.height <= 390 * 0.9 - 148 + 1);
  assert.ok(Math.abs(mobileLandscape.width / mobileLandscape.height - 16 / 9) < 0.02);
});
