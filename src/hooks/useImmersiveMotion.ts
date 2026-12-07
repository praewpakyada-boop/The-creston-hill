import {
  useCallback,
  useEffect,
  useState,
  type RefObject,
} from "react";
import {
  animateStaggerBatch,
  collectViewportTargets,
  inferTargetKind,
  resolveEaseEstate,
  type StaggerTarget,
} from "@/lib/staggerEntrance";

const INTRO_KEY = "ch_intro_seen";
const PARALLAX_LIMIT = 0.04;
const CURTAIN_DURATION = 1050;
const CURTAIN_FAILSAFE = 1500;

export type CurtainPhase = "open" | "closing" | "closed";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function initialCurtainPhase(isHome: boolean): CurtainPhase {
  if (
    typeof window === "undefined" ||
    !isHome ||
    window.location.hash ||
    new URLSearchParams(window.location.search).get("autostart") === "1" ||
    new URLSearchParams(window.location.search).get("capture") === "1" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "closed";
  }

  try {
    return sessionStorage.getItem(INTRO_KEY) ? "closed" : "open";
  } catch {
    return "closed";
  }
}

export function useEntranceCurtain(isHome: boolean) {
  const [phase, setPhase] = useState<CurtainPhase>(() =>
    initialCurtainPhase(isHome),
  );

  const dismiss = useCallback(() => {
    setPhase((current) => (current === "open" ? "closing" : current));
  }, []);

  const skip = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // Ignore restricted storage environments.
    }
    setPhase("closed");
  }, []);

  useEffect(() => {
    if (!isHome) {
      setPhase("closed");
      return;
    }

    if (phase !== "open") return;

    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      skip();
      return;
    }

    const timeout = window.setTimeout(dismiss, CURTAIN_FAILSAFE);
    return () => window.clearTimeout(timeout);
  }, [isHome, phase, dismiss, skip]);

  useEffect(() => {
    if (phase !== "closing") return;

    const timeout = window.setTimeout(skip, CURTAIN_DURATION + 100);
    return () => window.clearTimeout(timeout);
  }, [phase, skip]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (media.matches) skip();
    };

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [skip]);

  return {
    phase: isHome ? phase : ("closed" as CurtainPhase),
    visible: isHome && phase !== "closed",
    dismiss,
    skip,
  };
}

export function useImmersiveMotion(
  root: RefObject<HTMLElement | null>,
  routeKey: string,
): void {
  useEffect(() => {
    const container = root.current;
    if (!container) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;

    const initialise = () => {
      dispose?.();
      dispose = undefined;

      if (preference.matches) return;

      const excluded = (element: HTMLElement) =>
        Boolean(element.closest("[data-motion-exclude]"));

      const easing = resolveEaseEstate();
      const targetMeta = new WeakMap<HTMLElement, StaggerTarget>();
      const activeAnimations: Animation[] = [];

      let observer: IntersectionObserver | undefined;
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            const entering: StaggerTarget[] = [];
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const element = entry.target as HTMLElement;
              observer?.unobserve(element);
              if (element.dataset.motionEntered === "true") continue;
              entering.push(
                targetMeta.get(element) ?? {
                  element,
                  kind: inferTargetKind(element),
                },
              );
            }

            if (entering.length > 0) {
              const batch = animateStaggerBatch(entering, {
                easing,
                reducedMotion: false,
              });
              activeAnimations.push(...batch);
            }
          },
          { threshold: 0.08, rootMargin: "0px 0px -2% 0px" },
        );
      }

      const observedSet = new WeakSet<HTMLElement>();
      let targets: Array<{ frame: HTMLElement; layer: HTMLElement }> = [];
      let raf: number | null = null;
      let resizeObserver: ResizeObserver | undefined;

      const update = () => {
        raf = null;
        const viewport = window.innerHeight;

        const offsets = targets.map(({ frame, layer }) => {
          const rect = frame.getBoundingClientRect();
          if (rect.height <= 0 || rect.bottom <= 0 || rect.top >= viewport) {
            return { layer, offset: 0 };
          }

          const availableBleed = Math.max(
            0,
            (layer.offsetHeight - frame.clientHeight) / 2,
          );
          const limit = Math.min(rect.height * PARALLAX_LIMIT, availableBleed);
          const progress = clamp(
            (viewport / 2 - (rect.top + rect.height / 2)) /
              ((viewport + rect.height) / 2),
            -1,
            1,
          );

          return { layer, offset: progress * limit };
        });

        for (const { layer, offset } of offsets) {
          layer.style.setProperty("--parallax-offset", `${offset.toFixed(2)}px`);
        }
      };

      const schedule = () => {
        if (raf !== null) return;
        raf = window.requestAnimationFrame(update);
      };

      const registerNodes = () => {
        if (observer) {
          const discovered = collectViewportTargets(container, observedSet);

          for (const target of discovered) {
            observedSet.add(target.element);
            targetMeta.set(target.element, target);
            // Above-the-fold hero content stays immediately visible without entrance delay.
            if (target.element.getBoundingClientRect().top < window.innerHeight * 0.92) {
              continue;
            }
            observer.observe(target.element);
          }
        }

        targets = Array.from(
          container.querySelectorAll<HTMLElement>("[data-parallax-frame]"),
        ).flatMap((frame) => {
          if (excluded(frame)) return [];
          const layer = frame.querySelector<HTMLElement>(
            ":scope > [data-parallax-layer]",
          );
          return layer ? [{ frame, layer }] : [];
        });

        if (resizeObserver) {
          resizeObserver.disconnect();
          for (const { frame } of targets) resizeObserver.observe(frame);
        }
        if (targets.length > 0) schedule();
      };

      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(schedule);
      }

      registerNodes();

      // Re-register lazy-loaded route sections when Suspense resolves.
      let mutationObserver: MutationObserver | undefined;
      if ("MutationObserver" in window) {
        mutationObserver = new MutationObserver(() => registerNodes());
        mutationObserver.observe(container, { childList: true, subtree: true });
      }

      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });

      dispose = () => {
        observer?.disconnect();
        resizeObserver?.disconnect();
        mutationObserver?.disconnect();
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);

        if (raf !== null) window.cancelAnimationFrame(raf);
        for (const anim of activeAnimations) {
          try {
            anim.cancel();
          } catch {
            // Ignore completed animations
          }
        }
        for (const { layer } of targets) {
          layer.style.removeProperty("--parallax-offset");
        }
      };
    };

    initialise();
    preference.addEventListener("change", initialise);

    return () => {
      dispose?.();
      preference.removeEventListener("change", initialise);
    };
  }, [root, routeKey]);
}
