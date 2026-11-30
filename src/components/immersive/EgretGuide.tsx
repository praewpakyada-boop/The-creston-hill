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
 * 3-Act Lobby Cinematic Direction:
 * - Act I   (0.00–0.28): Idle -> Takeoff (Valley Portal Expansion)
 * - Act II  (0.28–0.56): Flight -> Glide (Full-Frame Valley Atmosphere)
 * - Act III (0.56–1.00): In-world 3D Gatehouse Landing owns the bird (overlay fades to 0)
 */
function getTargetClipName(
  progress: number,
  mode: "desktop" | "homeEntrance" | "mobile",
): EgretClipName {
  if (mode === "homeEntrance") {
    return progress < 0.35 ? "Flight" : "Glide";
  }
  if (progress < 0.06) return "Idle";
  if (progress < 0.28) return "Takeoff";
  if (progress < 0.44) return "Flight";
  return "Glide";
}

function computeFlightPose(
  progress: number,
  pointerX: number,
  pointerY: number,
  mode: "desktop" | "homeEntrance" | "mobile",
  reducedMotion: boolean,
) {
  if (mode === "mobile") {
    const wave = Math.sin(progress * Math.PI * 3);
    const xVw = 30 + wave * 6;
    const yVh = lerp(-34, -38, progress);
    const scale = 0.34;
    const rotateDeg = -8 + wave * 8;
    const opacity = progress > 0.92 ? lerp(0.48, 0.18, (progress - 0.92) / 0.08) : 0.48;
    const unfurl = smoothstep(0.0, 0.12, progress);
    const glideBeat = reducedMotion ? 0 : Math.sin(progress * Math.PI * 14);
    return {
      xVw,
      yVh,
      bankX: 0,
      bankY: 0,
      scale,
      rotateDeg,
      opacity,
      leftWingAngle: lerp(-22, 0, unfurl) + glideBeat * 6,
      rightWingAngle: lerp(22, 0, unfurl) - glideBeat * 6,
      wingSpanScale: lerp(0.75, 1.0, unfurl),
    };
  }

  if (mode === "homeEntrance") {
    return {
      xVw: 14,
      yVh: -12,
      bankX: reducedMotion ? 0 : pointerX * 12,
      bankY: reducedMotion ? 0 : pointerY * 7,
      scale: 0.96,
      rotateDeg: 4,
      opacity: 0.94,
      leftWingAngle: 0,
      rightWingAngle: 0,
      wingSpanScale: 1,
    };
  }

  const p1 = smoothstep(0.0, 0.28, progress);
  const p2 = smoothstep(0.28, 0.56, progress);
  const pGateOut = smoothstep(0.51, 0.58, progress);

  // V4.4 Cinematic Direction:
  // Start perched/taking off at the right shoreline edge of the rectangular landscape aperture
  // (never floating awkwardly at center water, never obstructing headlines or navigation),
  // then arc gracefully across the valley sky in Act 02 before handing off to the 3D Gatehouse.
  let xVw = 24;
  let yVh = 22;
  let scale = 0.72;
  let rotateDeg = -4;
  let opacity = 1;

  if (progress < 0.28) {
    xVw = lerp(24, 16, p1);
    yVh = lerp(22, -6, p1);
    scale = lerp(0.72, 0.98, p1);
    rotateDeg = lerp(-4, 6, p1);
  } else if (progress < 0.58) {
    xVw = lerp(16, 20, p2);
    yVh = lerp(-6, -12, p2);
    scale = lerp(0.98, 0.9, p2);
    rotateDeg = lerp(6, -6, p2);
    // Seamlessly hand off to the in-world 3D Egret inside GatehouseLandingScene
    opacity = 1 - pGateOut;
  } else {
    xVw = 20;
    yVh = -14;
    scale = 0.88;
    rotateDeg = -6;
    opacity = 0;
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

        // Separate camera choreography — V4.4 Three-Quarter / Side-Facing Editorial Orientation
        // Replaces stiff frontal standing pose with graceful 3/4 profile leading the eye into the valley
        const flightBlend = smoothstep(0.04, 0.34, progress);
        const camX = lerp(2.15, 1.5, flightBlend) + pointerX * 0.2;
        const camY = lerp(0.42, 0.88, flightBlend) - pointerY * 0.14;
        const camZ = lerp(0.88, -1.7, flightBlend);
        threeRuntime.camera.position.set(camX, camY, camZ);
        threeRuntime.camera.lookAt(0, 0.04, 0);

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

    // Lazy-load Three.js + GLB on desktop viewports (>960px) only when motion is allowed
    // Prevents hidden desktop WebGL contexts from consuming GPU/CPU on mobile & tablet
    async function initThreeIfGlbReady() {
      if (reducedMotion || mode === "mobile") return;
      if (typeof window !== "undefined" && window.innerWidth <= 960) return;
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
