import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  EASE_ESTATE_FALLBACK,
  STAGGER_PRESETS,
  animateStaggerBatch,
  buildEntranceKeyframes,
  buildEntranceTiming,
  computeStaggerDelayMs,
  resolveEaseEstate,
  sortTargetsInReadingOrder,
  type StaggerTarget,
} from "./staggerEntrance";

describe("WAAPI Staggered Entrance Engine (--ease-estate)", () => {
  it("resolves --ease-estate fallback cleanly outside browser environments", () => {
    assert.equal(resolveEaseEstate(null), "cubic-bezier(0.22, 1, 0.36, 1)");
    assert.equal(EASE_ESTATE_FALLBACK, "cubic-bezier(0.22, 1, 0.36, 1)");
  });

  it("computes clamped stagger delays for text and image presets", () => {
    assert.equal(computeStaggerDelayMs(0, "text"), 0);
    assert.equal(computeStaggerDelayMs(1, "text"), STAGGER_PRESETS.text.staggerStepMs);
    assert.equal(computeStaggerDelayMs(2, "text"), STAGGER_PRESETS.text.staggerStepMs * 2);
    assert.equal(computeStaggerDelayMs(20, "text"), STAGGER_PRESETS.text.maxDelayMs);

    assert.equal(computeStaggerDelayMs(0, "image"), 0);
    assert.equal(computeStaggerDelayMs(2, "image"), STAGGER_PRESETS.image.staggerStepMs * 2);
    assert.equal(computeStaggerDelayMs(20, "image"), STAGGER_PRESETS.image.maxDelayMs);
  });

  it("builds GPU-composited keyframes and timing with --ease-estate easing", () => {
    const textFrames = buildEntranceKeyframes("text");
    assert.equal(textFrames.length, 2);
    assert.equal(textFrames[1].opacity, 1);
    assert.equal(textFrames[1].transform, "translate3d(0, 0, 0) scale(1)");

    const imageFrames = buildEntranceKeyframes("image");
    assert.match(String(imageFrames[0].transform), /scale\(1\.03\)/);

    const timing = buildEntranceTiming("text", 2);
    assert.equal(timing.easing, EASE_ESTATE_FALLBACK);
    assert.equal(timing.delay, STAGGER_PRESETS.text.staggerStepMs * 2);
    assert.equal(timing.fill, "both");
  });

  it("sorts entering elements in top-to-bottom, left-to-right visual reading order", () => {
    const makeTarget = (id: string, top: number, left: number): StaggerTarget => ({
      kind: "text",
      element: {
        id,
        getBoundingClientRect: () => ({ top, left, width: 100, height: 40 } as DOMRect),
      } as unknown as HTMLElement,
    });

    const sorted = sortTargetsInReadingOrder([
      makeTarget("row2-right", 220, 400),
      makeTarget("row1-right", 100, 420),
      makeTarget("row2-left", 212, 40),
      makeTarget("row1-left", 104, 40),
    ]);

    assert.deepEqual(
      sorted.map((t) => t.element.id),
      ["row1-left", "row1-right", "row2-left", "row2-right"],
    );
  });

  it("invokes Element.prototype.animate with progressive staggered delays and respects reducedMotion", () => {
    const calls: Array<{ id: string; delay: number; easing: string }> = [];

    const makeMockEl = (id: string, top: number): HTMLElement => {
      const styleMap = new Map<string, string>();
      return {
        id,
        dataset: {},
        style: {
          opacity: "",
          transform: "",
          setProperty: (k: string, v: string) => styleMap.set(k, v),
        },
        getBoundingClientRect: () => ({ top, left: 0, width: 200, height: 50 } as DOMRect),
        animate: (_keyframes: Keyframe[], opts: KeyframeAnimationOptions) => {
          calls.push({ id, delay: Number(opts.delay), easing: String(opts.easing) });
          return { cancel: () => {}, onfinish: null } as unknown as Animation;
        },
      } as unknown as HTMLElement;
    };

    const elA = makeMockEl("heading", 100);
    const elB = makeMockEl("body", 160);
    const elC = makeMockEl("photo", 260);

    const anims = animateStaggerBatch(
      [
        { element: elC, kind: "image" },
        { element: elA, kind: "text" },
        { element: elB, kind: "text" },
      ],
      { easing: EASE_ESTATE_FALLBACK },
    );

    assert.equal(anims.length, 3);
    assert.deepEqual(calls, [
      { id: "heading", delay: 0, easing: EASE_ESTATE_FALLBACK },
      { id: "body", delay: 85, easing: EASE_ESTATE_FALLBACK },
      { id: "photo", delay: 220, easing: EASE_ESTATE_FALLBACK },
    ]);
    assert.equal(elA.dataset.motionEntered, "true");
    assert.equal(elA.dataset.motionEngine, "waapi");

    // Reduced motion should bypass Element.animate calls entirely
    const callsBefore = calls.length;
    const elReduced = makeMockEl("reduced", 320);
    const reducedAnims = animateStaggerBatch([{ element: elReduced, kind: "text" }], {
      reducedMotion: true,
    });
    assert.equal(reducedAnims.length, 0);
    assert.equal(calls.length, callsBefore);
    assert.equal(elReduced.dataset.motionEntered, "true");
  });
});
