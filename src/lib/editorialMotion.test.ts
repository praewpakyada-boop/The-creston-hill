import test from "node:test";
import assert from "node:assert/strict";
import {
  EDITORIAL_EASE,
  EDITORIAL_VIEWPORT,
  getContentRevealProps,
  getImageRevealProps,
  getLazyImageFadeConfig,
  getStaggerDelay,
} from "./editorialMotion";

test("getStaggerDelay increments smoothly and caps at maxDelay", () => {
  assert.equal(getStaggerDelay(0), 0);
  assert.equal(getStaggerDelay(1), 0.11);
  assert.equal(getStaggerDelay(3), 0.33);
  assert.equal(getStaggerDelay(8), 0.36);
  assert.equal(getStaggerDelay(-2), 0);
});

test("getContentRevealProps returns luxury vertical glide and respects reduced motion", () => {
  const normal = getContentRevealProps({ delay: 0.12 });
  assert.deepEqual(normal.initial, { opacity: 0, y: 14 });
  assert.deepEqual(normal.whileInView, { opacity: 1, y: 0 });
  assert.equal(normal.viewport, EDITORIAL_VIEWPORT);
  assert.equal(normal.transition.duration, 1.05);
  assert.equal(normal.transition.delay, 0.12);
  assert.deepEqual(normal.transition.ease, EDITORIAL_EASE);

  const reduced = getContentRevealProps({ reducedMotion: true });
  assert.equal(reduced.initial, false);
  assert.equal(reduced.transition.duration, 0);
});

test("getImageRevealProps applies architectural curtain unmask while bypassing priority hero images", () => {
  const normal = getImageRevealProps({ delay: 0.1 });
  assert.deepEqual(normal.initial, { opacity: 0, y: 12, scale: 1.035, clipPath: "inset(3% 0% 0% 0%)" });
  assert.deepEqual(normal.whileInView, { opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)" });
  assert.equal(normal.transition.duration, 1.25);
  assert.equal(normal.transition.delay, 0.1);

  const priorityHero = getImageRevealProps({ priority: true });
  assert.equal(priorityHero.initial, false);
  assert.equal(priorityHero.transition.duration, 0);

  const reduced = getImageRevealProps({ reducedMotion: true });
  assert.equal(reduced.initial, false);
  assert.equal(reduced.transition.duration, 0);
});

test("getLazyImageFadeConfig animates opacity only to preserve CSS scale/hover transforms", () => {
  const active = getLazyImageFadeConfig({ priority: false, reveal: true, reducedMotion: false });
  assert.equal(active.animate, true);
  assert.deepEqual(active.initial, { opacity: 0 });
  assert.deepEqual(active.whileInView, { opacity: 1 });
  assert.equal("scale" in (active.initial as Record<string, unknown>), false);
  assert.equal("y" in (active.initial as Record<string, unknown>), false);

  assert.equal(getLazyImageFadeConfig({ priority: true }).animate, false);
  assert.equal(getLazyImageFadeConfig({ reveal: false }).animate, false);
  assert.equal(getLazyImageFadeConfig({ reducedMotion: true }).animate, false);
});
