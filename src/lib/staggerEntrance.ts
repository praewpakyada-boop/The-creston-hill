/**
 * THE CRESTON HILL — Standard Web Animations API (WAAPI) Staggered Entrance Engine.
 * Reads the `--ease-estate` timing curve directly from CSS (`cubic-bezier(0.22, 1, 0.36, 1)`),
 * animates GPU-composited `transform` and `opacity` only, and honours `prefers-reduced-motion`.
 */

export type StaggerElementKind = "text" | "image";

export const EASE_ESTATE_FALLBACK = "cubic-bezier(0.22, 1, 0.36, 1)";

export interface StaggerPreset {
  duration: number;
  distanceY: number;
  fromOpacity: number;
  fromScale: number;
  staggerStepMs: number;
  maxDelayMs: number;
}

export const STAGGER_PRESETS: Record<StaggerElementKind, StaggerPreset> = {
  text: {
    duration: 760,
    distanceY: 18,
    fromOpacity: 0.01,
    fromScale: 1,
    staggerStepMs: 85,
    maxDelayMs: 360,
  },
  image: {
    duration: 940,
    distanceY: 16,
    fromOpacity: 0.01,
    fromScale: 1.03,
    staggerStepMs: 110,
    maxDelayMs: 420,
  },
};

export interface StaggerAnimationOptions {
  easing?: string;
  staggerStepMs?: number;
  maxDelayMs?: number;
  durationMs?: number;
  reducedMotion?: boolean;
}

export interface StaggerTarget {
  element: HTMLElement;
  kind: StaggerElementKind;
  explicitIndex?: number;
}

/**
 * Reads the `--ease-estate` CSS custom property from `:root`, falling back to
 * `cubic-bezier(0.22, 1, 0.36, 1)` when computed styles are unavailable.
 */
export function resolveEaseEstate(doc?: Document | null): string {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : null);
  if (!targetDoc || typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return EASE_ESTATE_FALLBACK;
  }
  const value = window
    .getComputedStyle(targetDoc.documentElement)
    .getPropertyValue("--ease-estate")
    .trim();
  return value || EASE_ESTATE_FALLBACK;
}

export function computeStaggerDelayMs(
  index: number,
  kind: StaggerElementKind,
  customStepMs?: number,
  customMaxDelayMs?: number,
): number {
  const preset = STAGGER_PRESETS[kind];
  const safeIndex = Math.max(0, Math.floor(index));
  const step = customStepMs ?? preset.staggerStepMs;
  const cap = customMaxDelayMs ?? preset.maxDelayMs;
  return Math.min(safeIndex * step, cap);
}

export function buildEntranceKeyframes(kind: StaggerElementKind): Keyframe[] {
  const preset = STAGGER_PRESETS[kind];
  const fromTransform =
    preset.fromScale !== 1
      ? `translate3d(0, ${preset.distanceY}px, 0) scale(${preset.fromScale})`
      : `translate3d(0, ${preset.distanceY}px, 0)`;

  return [
    {
      opacity: preset.fromOpacity,
      transform: fromTransform,
    },
    {
      opacity: 1,
      transform: "translate3d(0, 0, 0) scale(1)",
    },
  ];
}

export function buildEntranceTiming(
  kind: StaggerElementKind,
  index: number,
  options: StaggerAnimationOptions = {},
): KeyframeAnimationOptions {
  const preset = STAGGER_PRESETS[kind];
  return {
    duration: options.durationMs ?? preset.duration,
    delay: computeStaggerDelayMs(index, kind, options.staggerStepMs, options.maxDelayMs),
    easing: options.easing || EASE_ESTATE_FALLBACK,
    fill: "both",
  };
}

/**
 * Sorts elements entering the viewport together in visual reading order
 * (top-to-bottom rows with a 24px tolerance, then left-to-right).
 */
export function sortTargetsInReadingOrder(targets: StaggerTarget[]): StaggerTarget[] {
  return [...targets].sort((a, b) => {
    if (a.explicitIndex !== undefined && b.explicitIndex !== undefined && a.explicitIndex !== b.explicitIndex) {
      return a.explicitIndex - b.explicitIndex;
    }
    const rectA = a.element.getBoundingClientRect();
    const rectB = b.element.getBoundingClientRect();
    const rowDiff = rectA.top - rectB.top;
    if (Math.abs(rowDiff) > 24) return rowDiff;
    return rectA.left - rectB.left;
  });
}

export function inferTargetKind(element: HTMLElement): StaggerElementKind {
  const explicit = element.dataset.reveal || element.dataset.staggerKind;
  if (explicit === "image") return "image";
  if (explicit === "type" || explicit === "text") return "text";

  const tag = element.tagName;
  if (tag === "IMG" || tag === "PICTURE" || tag === "FIGURE" || tag === "VIDEO") {
    return "image";
  }
  if (element.hasAttribute("data-parallax-frame") || element.querySelector(":scope > img, :scope > picture")) {
    return "image";
  }
  return "text";
}

function parseExplicitIndex(element: HTMLElement): number | undefined {
  const raw = element.dataset.staggerIndex;
  if (raw === undefined || raw === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : undefined;
}

/**
 * Animates a batch of entering elements with staggered Web Animations API calls
 * following the CSS `--ease-estate` curve. Returns the active Animation handles for cleanup.
 */
export function animateStaggerBatch(
  targets: StaggerTarget[],
  options: StaggerAnimationOptions = {},
): Animation[] {
  if (!targets.length) return [];

  const easing = options.easing || resolveEaseEstate();
  const ordered = sortTargetsInReadingOrder(targets);
  const animations: Animation[] = [];

  ordered.forEach((target, batchIndex) => {
    const { element, kind } = target;
    const effectiveIndex = target.explicitIndex ?? batchIndex;

    element.dataset.motionEngine = "waapi";
    element.dataset.motionEntered = "true";
    element.style.setProperty("--stagger-index", String(effectiveIndex));

    if (options.reducedMotion || typeof element.animate !== "function") {
      element.style.opacity = "";
      element.style.transform = "";
      return;
    }

    const keyframes = buildEntranceKeyframes(kind);
    const timing = buildEntranceTiming(kind, effectiveIndex, {
      ...options,
      easing,
    });

    try {
      const animation = element.animate(keyframes, timing);
      animation.onfinish = () => {
        element.dataset.motionSettled = "true";
      };
      animations.push(animation);
    } catch {
      element.dataset.motionSettled = "true";
    }
  });

  return animations;
}

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "[tabindex]",
  "[contenteditable]",
].join(",");

const EXPLICIT_TARGET_SELECTOR = '[data-reveal="type"], [data-reveal="image"], [data-stagger-item]';
const AUTO_TEXT_SELECTOR = "section h1, section h2, section h3, section p, section blockquote, section figcaption";
const AUTO_IMAGE_SELECTOR = "section figure, section picture, section [data-parallax-frame]";

function isEligibleElement(
  element: HTMLElement,
  observedSet: WeakSet<HTMLElement>,
  allowInteractive = false,
): boolean {
  if (observedSet.has(element)) return false;
  if (element.dataset.motionEntered === "true") return false;
  if (element.closest("[data-motion-exclude]")) return false;
  // Avoid double-animating nodes already managed by Framer Motion Reveal / ImageReveal
  if (element.closest('[data-motion-reveal="content"], [data-motion-reveal="image"]')) return false;
  if (!allowInteractive && (element.matches(INTERACTIVE_SELECTOR) || element.closest("button, a[href], form"))) {
    return false;
  }
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  return true;
}

/**
 * Discovers both explicitly tagged `[data-reveal]` / `[data-stagger-item]` nodes and
 * editorial text/image elements inside sections that aren't already Framer-animated.
 */
export function collectViewportTargets(
  container: HTMLElement,
  observedSet: WeakSet<HTMLElement>,
): StaggerTarget[] {
  const explicitNodes = Array.from(container.querySelectorAll<HTMLElement>(EXPLICIT_TARGET_SELECTOR));
  const autoNodes = Array.from(
    container.querySelectorAll<HTMLElement>(`${AUTO_TEXT_SELECTOR}, ${AUTO_IMAGE_SELECTOR}`),
  );

  const selected = new Set<HTMLElement>();
  const targets: StaggerTarget[] = [];

  for (const el of explicitNodes) {
    if (!isEligibleElement(el, observedSet, true)) continue;
    selected.add(el);
    targets.push({
      element: el,
      kind: inferTargetKind(el),
      explicitIndex: parseExplicitIndex(el),
    });
  }

  for (const el of autoNodes) {
    if (selected.has(el)) continue;
    if (!isEligibleElement(el, observedSet, false)) continue;
    // Do not animate an element nested inside another selected target (e.g. figcaption inside figure)
    let ancestor = el.parentElement;
    let hasSelectedAncestor = false;
    while (ancestor && ancestor !== container) {
      if (selected.has(ancestor) || observedSet.has(ancestor)) {
        hasSelectedAncestor = true;
        break;
      }
      ancestor = ancestor.parentElement;
    }
    if (hasSelectedAncestor) continue;

    selected.add(el);
    targets.push({
      element: el,
      kind: inferTargetKind(el),
      explicitIndex: parseExplicitIndex(el),
    });
  }

  return targets;
}
