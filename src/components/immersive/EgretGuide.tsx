import { useEffect, useRef, useState } from "react";
import type { FC, MutableRefObject } from "react";

export type EgretMotionState = {
  progress: number;
  pointerX: number;
  pointerY: number;
};

type EgretClipName = "Idle" | "Takeoff" | "Flight" | "Glide" | "Landing";

type EgretGuideProps = {
  /** Ref updated imperatively by native scroll/pointer listeners (zero React re-renders) */
  motionRef: MutableRefObject<EgretMotionState>;
  /** Desktop 5-act flight path, Home entrance flight, or Mobile floating guide */
  mode?: "desktop" | "homeEntrance" | "mobile";
  /** Respects prefers-reduced-motion */
  reducedMotion?: boolean;
};

declare global {
  interface Window {
    __TCH_EGRET_TELEMETRY__?: {
      renderer: "glb" | "svg";
      glbUrl: string | null;
      glbLoadMs: number | null;
      clips: string[];
      activeClip: string | null;
      contextLost: boolean;
      frameSamplesMs: number[];
    };
  }
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Section 04 Cinematic Direction — Exact 6-Act Clip Mapping:
 * - Act I   (0.00–0.16): Idle -> Takeoff
 * - Act II  (0.16–0.32): Flight -> Glide (Full-Frame Valley)
 * - Act III (0.32–0.52): In-world 3D Gatehouse Landing owns the bird (overlay fades to 0)
 * - Act IV  (0.52–0.76): Controlled Flight revealing Creston I–IV
 * - Act V   (0.76–0.89): Glide toward edge, letting Materiality photography lead
 * - Act VI  (0.89–1.00): Graceful Flight toward the horizon
 */
function getTargetClipName(
  progress: number,
  mode: "desktop" | "homeEntrance" | "mobile",
): EgretClipName {
  if (mode === "homeEntrance") {
    if (progress < 0.08) return "Idle";
    if (progress < 0.36) return "Takeoff";
    if (progress < 0.78) return "Flight";
    return "Glide";
  }
  if (progress < 0.04) return "Idle";
  if (progress < 0.16) return "Takeoff";
  if (progress < 0.25) return "Flight";
  if (progress < 0.34) return "Glide";
  if (progress < 0.76) return "Flight";
  if (progress < 0.89) return "Glide";
  return "Flight";
}

function computeFlightPose(
  progress: number,
  pointerX: number,
  pointerY: number,
  mode: "desktop" | "homeEntrance" | "mobile",
  reducedMotion: boolean,
) {
  if (mode === "mobile") {
    const wave = Math.sin(progress * Math.PI * 4);
    const xVw = 24 + wave * 12;
    const yVh = lerp(36, 18, progress);
    const scale = lerp(0.5, 0.4, progress);
    const rotateDeg = -10 + wave * 12;
    const opacity = progress > 0.94 ? lerp(0.85, 0.3, (progress - 0.94) / 0.06) : 0.85;
    const unfurl = smoothstep(0.0, 0.12, progress);
    const glideBeat = reducedMotion ? 0 : Math.sin(progress * Math.PI * 16);
    return {
      xVw,
      yVh,
      bankX: 0,
      bankY: 0,
      scale,
      rotateDeg,
      opacity,
      leftWingAngle: lerp(-24, 0, unfurl) + glideBeat * 8,
      rightWingAngle: lerp(24, 0, unfurl) - glideBeat * 8,
      wingSpanScale: lerp(0.72, 1.0, unfurl),
    };
  }

  if (mode === "homeEntrance") {
    const tFlight = smoothstep(0.0, 0.65, progress);
    const tFadeOut = smoothstep(0.72, 0.96, progress);
    return {
      xVw: lerp(0, 14, tFlight),
      yVh: lerp(8, -14, tFlight),
      bankX: reducedMotion ? 0 : pointerX * 14,
      bankY: reducedMotion ? 0 : pointerY * 8,
      scale: lerp(0.92, 1.16, smoothstep(0.0, 0.55, progress)) * lerp(1, 0.72, tFadeOut),
      rotateDeg: lerp(0, 8, tFlight),
      opacity: 1 - tFadeOut,
      leftWingAngle: 0,
      rightWingAngle: 0,
      wingSpanScale: 1,
    };
  }

  const p1 = smoothstep(0.0, 0.16, progress);
  const p2 = smoothstep(0.16, 0.32, progress);
  const pGateOut = smoothstep(0.28, 0.34, progress);
  const pGateReturn = smoothstep(0.50, 0.56, progress);
  const p4 = smoothstep(0.52, 0.76, progress);
  const p5Exit = smoothstep(0.75, 0.83, progress);
  const p6Enter = smoothstep(0.89, 0.96, progress);

  let xVw = 0;
  let yVh = 9;
  let scale = 0.92;
  let rotateDeg = 0;
  let opacity = 1;

  if (progress < 0.16) {
    xVw = lerp(0, 10, p1);
    yVh = lerp(9, -6, p1);
    scale = lerp(0.92, 1.1, p1);
    rotateDeg = lerp(0, 8, p1);
  } else if (progress < 0.34) {
    xVw = lerp(10, 16, p2);
    yVh = lerp(-6, -12, p2);
    scale = lerp(1.1, 0.96, p2);
    rotateDeg = lerp(8, -8, p2);
    // Seamlessly hand off to the in-world 3D Egret inside GatehouseLandingScene
    opacity = 1 - pGateOut;
  } else if (progress < 0.50) {
    // Hidden while in-world 3D Egret executes Landing at the Gatehouse
    xVw = 16;
    yVh = -18;
    scale = 0.92;
    rotateDeg = -6;
    opacity = 0;
  } else if (progress < 0.76) {
    const wave = Math.sin(p4 * Math.PI * 2);
    xVw = lerp(16, -14, p4);
    yVh = -26 + wave * 5;
    scale = lerp(0.94, 0.82, p4);
    rotateDeg = lerp(-8, 12, p4) + wave * 4;
    opacity = pGateReturn;
  } else if (progress < 0.89) {
    xVw = lerp(-14, 52, p5Exit);
    yVh = lerp(-26, -54, p5Exit);
    scale = lerp(0.82, 0.56, p5Exit);
    rotateDeg = lerp(12, 22, p5Exit);
    opacity = 1 - p5Exit;
  } else {
    xVw = lerp(-20, 0, p6Enter);
    yVh = lerp(-14, -26, p6Enter);
    scale = lerp(0.68, 0.52, p6Enter);
    rotateDeg = lerp(10, 0, p6Enter);
    opacity = p6Enter * 0.92;
  }

  const unfurl = smoothstep(0.0, 0.14, progress);
  const glideBeat = reducedMotion ? 0 : Math.sin(progress * Math.PI * 14);
  return {
    xVw,
    yVh,
    bankX: reducedMotion ? 0 : pointerX * 14,
    bankY: reducedMotion ? 0 : pointerY * 9,
    scale,
    rotateDeg: rotateDeg + (reducedMotion ? 0 : pointerX * 5),
    opacity,
    leftWingAngle: lerp(-28, 0, unfurl) + glideBeat * 7,
    rightWingAngle: lerp(28, 0, unfurl) - glideBeat * 7,
    wingSpanScale: lerp(0.68, 1.0, unfurl),
  };
}

/**
 * V4.3.1 Living Egret Runtime (TCH_EGRET_01_4INF.glb):
 * - Single unified requestAnimationFrame loop (zero duplicate loops).
 * - AnimationMixer is the sole owner of skeletal animation (zero manual bone writes).
 * - Separates skeletal animation from scene position/scale/camera choreography.
 * - Deterministic scroll-aware clip blending & reverse-scroll safe.
 * - Handles WebGL context loss, off-screen/hidden pause, and full GPU disposal.
 */
export const EgretGuide: FC<EgretGuideProps> = ({
  motionRef,
  mode = "desktop",
  reducedMotion = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const leftWingRef = useRef<SVGGElement | null>(null);
  const rightWingRef = useRef<SVGGElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [renderMode, setRenderMode] = useState<"svg" | "glb">("svg");

  useEffect(() => {
    let cancelled = false;
    let isPageVisible = typeof document !== "undefined" ? document.visibilityState !== "hidden" : true;
    let isIntersecting = true;
    let contextLost = false;
    let rafId = 0;

    // Three.js runtime handles (populated lazily when GLB loads)
    type ThreeRuntime = {
      renderer: import("three").WebGLRenderer;
      scene: import("three").Scene;
      camera: import("three").PerspectiveCamera;
      mixer: import("three").AnimationMixer;
      actions: Map<string, import("three").AnimationAction>;
      currentClip: string;
      lastTimeMs: number;
      prevProgress: number;
      dispose: () => void;
    };
    let threeRuntime: ThreeRuntime | null = null;

    if (typeof window !== "undefined") {
      window.__TCH_EGRET_TELEMETRY__ = {
        renderer: "svg",
        glbUrl: null,
        glbLoadMs: null,
        clips: [],
        activeClip: null,
        contextLost: false,
        frameSamplesMs: [],
      };
    }

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState !== "hidden";
      if (threeRuntime && isPageVisible) {
        threeRuntime.lastTimeMs = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && wrapperRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          isIntersecting = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "200px" },
      );
      observer.observe(wrapperRef.current);
    }

    // Single unified 60fps loop driving wrapper choreography + Three.js render when visible
    const tick = (nowMs: number) => {
      if (cancelled) return;

      const el = wrapperRef.current;
      const { progress, pointerX, pointerY } = motionRef.current;
      const pose = computeFlightPose(progress, pointerX, pointerY, mode, reducedMotion);

      if (el) {
        el.style.opacity = pose.opacity.toFixed(3);
        el.style.transform = `translate3d(calc(-50% + ${pose.xVw.toFixed(2)}vw + ${pose.bankX.toFixed(1)}px), calc(-50% + ${pose.yVh.toFixed(2)}vh + ${pose.bankY.toFixed(1)}px), 0) scale(${pose.scale.toFixed(3)}) rotate(${pose.rotateDeg.toFixed(1)}deg)`;

        if (!threeRuntime) {
          if (leftWingRef.current) {
            leftWingRef.current.style.transform = `rotate(${pose.leftWingAngle.toFixed(1)}deg) scaleX(${pose.wingSpanScale.toFixed(3)})`;
          }
          if (rightWingRef.current) {
            rightWingRef.current.style.transform = `rotate(${pose.rightWingAngle.toFixed(1)}deg) scaleX(${pose.wingSpanScale.toFixed(3)})`;
          }
        }
      }

      if (threeRuntime && isPageVisible && isIntersecting && !contextLost && pose.opacity > 0.01) {
        const dtMs = Math.max(0, Math.min(nowMs - threeRuntime.lastTimeMs, 50));
        threeRuntime.lastTimeMs = nowMs;

        // Deterministic scroll-driven clip selection & reverse-scroll safe blending
        const desiredClip = getTargetClipName(progress, mode);
        if (desiredClip !== threeRuntime.currentClip && threeRuntime.actions.has(desiredClip)) {
          const nextAction = threeRuntime.actions.get(desiredClip)!;
          const prevAction = threeRuntime.currentClip ? threeRuntime.actions.get(threeRuntime.currentClip) : undefined;
          const isReverse = progress < threeRuntime.prevProgress;
          const fadeSec = isReverse ? 0.3 : 0.42;

          nextAction.enabled = true;
          nextAction.setEffectiveTimeScale(1);
          nextAction.setEffectiveWeight(1);
          nextAction.reset();
          if (prevAction && prevAction !== nextAction) {
            prevAction.crossFadeTo(nextAction, fadeSec, false);
          }
          nextAction.play();
          threeRuntime.currentClip = desiredClip;
          if (window.__TCH_EGRET_TELEMETRY__) {
            window.__TCH_EGRET_TELEMETRY__.activeClip = desiredClip;
          }
        }
        threeRuntime.prevProgress = progress;

        // Sole owner of skeletal animation
        threeRuntime.mixer.update(dtMs / 1000);

        // Separate camera choreography
        const flightBlend = smoothstep(0.04, 0.3, progress);
        const camX = lerp(0.95, 1.35, flightBlend) + pointerX * 0.24;
        const camY = lerp(0.55, 0.95, flightBlend) - pointerY * 0.15;
        const camZ = lerp(2.15, -1.85, flightBlend);
        threeRuntime.camera.position.set(camX, camY, camZ);
        threeRuntime.camera.lookAt(0, 0.02, 0);

        const renderStart = performance.now();
        threeRuntime.renderer.render(threeRuntime.scene, threeRuntime.camera);
        const renderElapsed = performance.now() - renderStart;

        if (window.__TCH_EGRET_TELEMETRY__ && window.__TCH_EGRET_TELEMETRY__.frameSamplesMs.length < 180) {
          window.__TCH_EGRET_TELEMETRY__.frameSamplesMs.push(Number(renderElapsed.toFixed(2)));
        }
      } else if (threeRuntime) {
        threeRuntime.lastTimeMs = nowMs;
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Start single loop immediately (runs SVG choreography while GLB lazy-loads)
    tick(performance.now());

    // Lazy-load Three.js + GLB on desktop when motion is allowed
    async function initThreeIfGlbReady() {
      if (reducedMotion || mode === "mobile") return;
      try {
        const res = await fetch("/assets/3d/manifest.json", { cache: "no-store" });
        if (!res.ok) return;
        const manifest = (await res.json()) as { glbReady?: boolean; url?: string };
        if (!manifest.glbReady || !manifest.url || cancelled) return;

        const host = canvasHostRef.current;
        if (!host) return;

        // Verify WebGL availability before loading heavy Three.js chunks
        const probeCanvas = document.createElement("canvas");
        const probeCtx = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
        if (!probeCtx) return;

        const t0 = performance.now();
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        if (cancelled) return;

        const W = 440;
        const H = 320;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(W, H);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

        const onContextLost = (e: Event) => {
          e.preventDefault();
          contextLost = true;
          if (window.__TCH_EGRET_TELEMETRY__) {
            window.__TCH_EGRET_TELEMETRY__.contextLost = true;
            window.__TCH_EGRET_TELEMETRY__.renderer = "svg";
          }
          setRenderMode("svg");
        };
        const onContextRestored = () => {
          contextLost = false;
          if (window.__TCH_EGRET_TELEMETRY__) {
            window.__TCH_EGRET_TELEMETRY__.contextLost = false;
            window.__TCH_EGRET_TELEMETRY__.renderer = "glb";
          }
          setRenderMode("glb");
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
        renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, W / H, 0.05, 50);

        const hemi = new THREE.HemisphereLight(0xf7f2ea, 0x81736a, 1.5);
        const key = new THREE.DirectionalLight(0xffffff, 1.65);
        key.position.set(3.5, 5.5, 4.0);
        const rim = new THREE.DirectionalLight(0xc4ad8a, 0.95);
        rim.position.set(-4.0, 2.5, -3.5);
        scene.add(hemi, key, rim);

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        const gltf = await loader.loadAsync(manifest.url);
        if (cancelled) {
          renderer.dispose();
          return;
        }

        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const normScale = 1.35 / maxDim;

        const pivot = new THREE.Group();
        model.position.copy(center).multiplyScalar(-1);
        pivot.add(model);
        pivot.scale.setScalar(normScale);
        scene.add(pivot);

        const mixer = new THREE.AnimationMixer(model);
        const actions = new Map<string, import("three").AnimationAction>();
        for (const clip of gltf.animations) {
          actions.set(clip.name, mixer.clipAction(clip));
        }

        const initialClip = getTargetClipName(motionRef.current.progress, mode);
        const initialAction = actions.get(initialClip);
        if (initialAction) {
          initialAction.reset().play();
        }

        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const loadMs = Number((performance.now() - t0).toFixed(1));
        if (window.__TCH_EGRET_TELEMETRY__) {
          window.__TCH_EGRET_TELEMETRY__.renderer = "glb";
          window.__TCH_EGRET_TELEMETRY__.glbUrl = manifest.url;
          window.__TCH_EGRET_TELEMETRY__.glbLoadMs = loadMs;
          window.__TCH_EGRET_TELEMETRY__.clips = gltf.animations.map((c) => c.name);
          window.__TCH_EGRET_TELEMETRY__.activeClip = initialClip;
        }

        const dispose = () => {
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
          renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
          mixer.stopAllAction();
          mixer.uncacheRoot(model);
          scene.traverse((obj) => {
            const mesh = obj as import("three").Mesh;
            if (mesh.geometry) mesh.geometry.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
            for (const mat of mats) {
              const std = mat as import("three").MeshStandardMaterial;
              std.map?.dispose();
              std.normalMap?.dispose();
              std.roughnessMap?.dispose();
              std.metalnessMap?.dispose();
              std.aoMap?.dispose();
              mat.dispose();
            }
          });
          renderer.dispose();
          if (host) host.innerHTML = "";
        };

        threeRuntime = {
          renderer,
          scene,
          camera,
          mixer,
          actions,
          currentClip: initialClip,
          lastTimeMs: performance.now(),
          prevProgress: motionRef.current.progress,
          dispose,
        };
        setRenderMode("glb");
      } catch {
        if (!cancelled) setRenderMode("svg");
      }
    }

    void initThreeIfGlbReady();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (observer) observer.disconnect();
      if (threeRuntime) {
        threeRuntime.dispose();
        threeRuntime = null;
      }
    };
  }, [mode, motionRef, reducedMotion]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid={mode === "mobile" ? "egret-guide-mobile" : "egret-guide"}
      data-egret-renderer={renderMode}
      style={{
        position: mode === "mobile" ? "fixed" : "absolute",
        left: "50%",
        top: "50%",
        zIndex: mode === "mobile" ? 42 : 34,
        pointerEvents: "none",
        willChange: "transform, opacity",
      }}
    >
      {/* Three.js WebGL Host (Normalized 4-Influence TCH_EGRET_01_4INF.glb) */}
      <div
        ref={canvasHostRef}
        style={{
          display: renderMode === "glb" ? "block" : "none",
          width: 440,
          height: 320,
          filter: "drop-shadow(0 18px 24px rgba(74, 59, 52, 0.16))",
        }}
      />

      {/* Sculptural CI-Neutral SVG Fallback */}
      {renderMode === "svg" && (
        <svg
          width="240"
          height="168"
          viewBox="0 0 260 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            overflow: "visible",
            filter: "drop-shadow(0 18px 22px rgba(74, 59, 52, 0.14))",
          }}
        >
          <defs>
            <linearGradient id={`egretWingL-${mode}`} x1="128" y1="78" x2="12" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7F2EA" />
              <stop offset="68%" stopColor="#EFE7DC" />
              <stop offset="100%" stopColor="#D8D0C5" />
            </linearGradient>
            <linearGradient id={`egretWingR-${mode}`} x1="132" y1="78" x2="248" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7F2EA" />
              <stop offset="68%" stopColor="#EFE7DC" />
              <stop offset="100%" stopColor="#D8D0C5" />
            </linearGradient>
            <linearGradient id={`egretBody-${mode}`} x1="130" y1="22" x2="130" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7F2EA" />
              <stop offset="65%" stopColor="#EFE7DC" />
              <stop offset="100%" stopColor="#D8D0C5" />
            </linearGradient>
          </defs>
          <g ref={leftWingRef} style={{ transformOrigin: "126px 80px" }}>
            <path
              d="M126 78 C 102 64, 64 56, 16 68 C 28 77, 46 84, 62 88 C 44 92, 34 96, 26 102 C 56 104, 88 98, 124 92 Z"
              fill={`url(#egretWingL-${mode})`}
              stroke="#C4AD8A"
              strokeWidth="0.75"
              strokeOpacity="0.7"
            />
          </g>
          <g ref={rightWingRef} style={{ transformOrigin: "134px 80px" }}>
            <path
              d="M134 78 C 158 64, 196 56, 244 68 C 232 77, 214 84, 198 88 C 216 92, 226 96, 234 102 C 204 104, 172 98, 136 92 Z"
              fill={`url(#egretWingR-${mode})`}
              stroke="#C4AD8A"
              strokeWidth="0.75"
              strokeOpacity="0.7"
            />
          </g>
          <path d="M127 112 L 125 154 M133 112 L 135 154" stroke="#5D4B43" strokeWidth="1.15" strokeLinecap="round" opacity="0.75" />
          <path d="M124 102 L 130 124 L 136 102 Z" fill="#EFE7DC" stroke="#C4AD8A" strokeWidth="0.6" strokeOpacity="0.6" />
          <path d="M130 44 C 134 52, 138 68, 138 86 C 138 100, 134 110, 130 114 C 126 110, 122 100, 122 86 C 122 68, 126 52, 130 44 Z" fill={`url(#egretBody-${mode})`} stroke="#C4AD8A" strokeWidth="0.7" strokeOpacity="0.65" />
          <ellipse cx="130" cy="41" rx="4.2" ry="6.2" fill="#F7F2EA" stroke="#C4AD8A" strokeWidth="0.6" />
          <path d="M128.4 36 L 130 18 L 131.6 36 Z" fill="#A49386" />
        </svg>
      )}
    </div>
  );
};
