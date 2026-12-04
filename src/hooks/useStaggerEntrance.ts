import { useEffect, type RefObject } from "react";
import {
  animateStaggerBatch,
  inferTargetKind,
  resolveEaseEstate,
  type StaggerAnimationOptions,
  type StaggerTarget,
} from "@/lib/staggerEntrance";

export interface UseStaggerEntranceOptions extends StaggerAnimationOptions {
  /** CSS selector for children to stagger inside the container. Defaults to `[data-stagger-item]`. */
  selector?: string;
  /** IntersectionObserver threshold. Defaults to `0.12`. */
  threshold?: number;
  /** IntersectionObserver rootMargin. Defaults to `"0px 0px -4% 0px"`. */
  rootMargin?: string;
  /** Re-run observation when a key (such as route or active tab) changes. */
  triggerKey?: string | number;
}

/**
 * Observes text and image elements inside `containerRef` and plays a staggered
 * Web Animations API entrance following the CSS `--ease-estate` timing curve.
 */
export function useStaggerEntrance(
  containerRef: RefObject<HTMLElement | null>,
  options: UseStaggerEntranceOptions = {},
): void {
  const {
    selector = '[data-stagger-item], [data-reveal="type"], [data-reveal="image"]',
    threshold = 0.12,
    rootMargin = "0px 0px -4% 0px",
    staggerStepMs,
    maxDelayMs,
    durationMs,
    easing,
    triggerKey = "",
  } = options;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = Array.from(container.querySelectorAll<HTMLElement>(selector));
    if (!nodes.length) return;

    const activeAnimations: Animation[] = [];
    const resolvedEasing = easing || resolveEaseEstate();

    if (reducedMotion || !("IntersectionObserver" in window)) {
      const targets: StaggerTarget[] = nodes.map((element, idx) => ({
        element,
        kind: inferTargetKind(element),
        explicitIndex: idx,
      }));
      animateStaggerBatch(targets, { reducedMotion: true, easing: resolvedEasing });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entering: StaggerTarget[] = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          entering.push({
            element,
            kind: inferTargetKind(element),
          });
        }

        if (entering.length > 0) {
          const batchAnimations = animateStaggerBatch(entering, {
            easing: resolvedEasing,
            staggerStepMs,
            maxDelayMs,
            durationMs,
            reducedMotion: false,
          });
          activeAnimations.push(...batchAnimations);
        }
      },
      { threshold, rootMargin },
    );

    for (const node of nodes) {
      if (node.dataset.motionEntered === "true") continue;
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
      for (const anim of activeAnimations) {
        try {
          anim.cancel();
        } catch {
          // Ignore already-finished animations
        }
      }
    };
  }, [containerRef, selector, threshold, rootMargin, staggerStepMs, maxDelayMs, durationMs, easing, triggerKey]);
}
