import test from "node:test";
import assert from "node:assert/strict";
import {
  EDITORIAL_EASE,
  EDITORIAL_VIEWPORT,
  KINETIC_EASE,
  KINETIC_SPRING,
  QUIET_TEXT_VIEWPORT,
  SECTION_VIEWPORT,
  getContentRevealProps,
  getHairlineRevealProps,
  getImageRevealProps,
  getKineticWordProps,
  getLazyImageFadeConfig,
  getRouteTransitionProps,
  getScrollFadeProps,
  getScrollStaggerContainerVariants,
  getScrollStaggerItemVariants,
  getSectionRevealProps,
  getStaggerDelay,
  getTextRevealProps,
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

test("getScrollStaggerContainerVariants and item variants animate subtly and disable cleanly under reduced motion", () => {
  const container = getScrollStaggerContainerVariants({ stagger: 0.09, delayChildren: 0.05 });
  assert.equal(container.visible.transition.staggerChildren, 0.09);
  assert.equal(container.visible.transition.delayChildren, 0.05);

  const reducedContainer = getScrollStaggerContainerVariants({ reducedMotion: true });
  assert.deepEqual(reducedContainer.hidden, { opacity: 1 });
  assert.equal(reducedContainer.visible.transition.staggerChildren, 0);
  assert.equal(reducedContainer.visible.transition.duration, 0);

  const textItem = getScrollStaggerItemVariants({ kind: "text" });
  assert.deepEqual(textItem.hidden, { opacity: 0, y: 16, scale: 1 });
  assert.equal(textItem.visible.opacity, 1);
  assert.equal(textItem.visible.y, 0);
  assert.deepEqual(textItem.visible.transition.ease, EDITORIAL_EASE);

  const imageItem = getScrollStaggerItemVariants({ kind: "image" });
  assert.deepEqual(imageItem.hidden, { opacity: 0, y: 14, scale: 1.025 });
  assert.equal(imageItem.visible.scale, 1);
  assert.equal(imageItem.visible.transition.duration, 1.25);

  const reducedItem = getScrollStaggerItemVariants({ kind: "image", reducedMotion: true });
  assert.deepEqual(reducedItem.hidden, { opacity: 1, y: 0, scale: 1 });
  assert.equal(reducedItem.visible.transition.duration, 0);
});

test("getScrollFadeProps provides gentle fade-in and strict reduced-motion bypass", () => {
  const normal = getScrollFadeProps({ delay: 0.06 });
  assert.deepEqual(normal.initial, { opacity: 0, y: 12 });
  assert.deepEqual(normal.whileInView, { opacity: 1, y: 0 });
  assert.equal(normal.viewport, EDITORIAL_VIEWPORT);
  assert.equal(normal.transition.duration, 0.85);
  assert.equal(normal.transition.delay, 0.06);

  const reduced = getScrollFadeProps({ reducedMotion: true });
  assert.equal(reduced.initial, false);
  assert.equal(reduced.transition.duration, 0);
});

test("getTextRevealProps and getHairlineRevealProps deliver restrained reveals with reduced-motion bypass", () => {
  const text = getTextRevealProps({ delay: 0.08 });
  assert.deepEqual(text.initial, { opacity: 0, y: 14 });
  assert.deepEqual(text.whileInView, { opacity: 1, y: 0 });
  assert.equal(text.viewport, QUIET_TEXT_VIEWPORT);
  assert.equal(text.transition.duration, 0.88);
  assert.equal(text.transition.delay, 0.08);
  assert.deepEqual(text.transition.ease, EDITORIAL_EASE);

  const reducedText = getTextRevealProps({ reducedMotion: true });
  assert.equal(reducedText.initial, false);
  assert.equal(reducedText.transition.duration, 0);

  const hairline = getHairlineRevealProps({ delay: 0.05 });
  assert.deepEqual(hairline.initial, { scaleX: 0, opacity: 0.35 });
  assert.deepEqual(hairline.whileInView, { scaleX: 1, opacity: 1 });
  assert.equal(hairline.transition.duration, 0.95);

  const reducedHairline = getHairlineRevealProps({ reducedMotion: true });
  assert.equal(reducedHairline.initial, false);
  assert.equal(reducedHairline.transition.duration, 0);
});

test("getSectionRevealProps fades content sections cleanly using SECTION_VIEWPORT and honors reduced motion", () => {
  const normal = getSectionRevealProps({ delay: 0.04 });
  assert.deepEqual(normal.initial, { opacity: 0, y: 14 });
  assert.deepEqual(normal.whileInView, { opacity: 1, y: 0 });
  assert.equal(normal.viewport, SECTION_VIEWPORT);
  assert.equal(SECTION_VIEWPORT.amount, "some");
  assert.equal(SECTION_VIEWPORT.once, true);
  assert.equal(normal.transition.duration, 0.92);
  assert.equal(normal.transition.delay, 0.04);
  assert.deepEqual(normal.transition.ease, EDITORIAL_EASE);

  const opacityOnly = getSectionRevealProps({ y: 0 });
  assert.deepEqual(opacityOnly.initial, { opacity: 0 });
  assert.deepEqual(opacityOnly.whileInView, { opacity: 1 });

  const reduced = getSectionRevealProps({ reducedMotion: true });
  assert.equal(reduced.initial, false);
  assert.equal(reduced.transition.duration, 0);
});

test("getKineticWordProps delivers crisp staggered word reveals and honors reduced motion", () => {
  const w0 = getKineticWordProps({ index: 0, delay: 0.05 });
  assert.deepEqual(w0.initial, { y: "108%", opacity: 0.01, rotate: 1.5 });
  assert.deepEqual(w0.whileInView, { y: "0%", opacity: 1, rotate: 0 });
  assert.equal(w0.transition.delay, 0.05);
  assert.deepEqual(w0.transition.ease, KINETIC_EASE);
  assert.equal(KINETIC_SPRING.type, "spring");

  const w20 = getKineticWordProps({ index: 20, delay: 0.05 });
  assert.equal(w20.transition.delay, 0.47);

  const reduced = getKineticWordProps({ index: 2, reducedMotion: true });
  assert.equal(reduced.initial, false);
  assert.equal(reduced.transition.duration, 0);
});

test("getRouteTransitionProps coordinates fade-in and subtle slide exit with reduced-motion bypass", () => {
  const normal = getRouteTransitionProps();
  assert.deepEqual(normal.initial, { opacity: 0, y: 16 });
  assert.equal(normal.animate.opacity, 1);
  assert.equal(normal.animate.y, 0);
  assert.equal(normal.animate.transition.duration, 0.44);
  assert.deepEqual(normal.animate.transition.ease, EDITORIAL_EASE);
  assert.equal(normal.exit.opacity, 0);
  assert.equal(normal.exit.y, -12);
  assert.equal(normal.exit.transition.duration, 0.26);
  assert.deepEqual(normal.exit.transition.ease, KINETIC_EASE);

  const reduced = getRouteTransitionProps({ reducedMotion: true });
  assert.equal(reduced.initial, false);
  assert.equal(reduced.animate.transition.duration, 0);
  assert.equal(reduced.exit.transition.duration, 0);
});


