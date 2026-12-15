import { useEffect, useRef, useState } from "react";
import type { FC } from "react";
import { useLocation } from "react-router-dom";
import { useReducedMotion } from "framer-motion";

declare global {
  interface Window {
    __TCH_COMPANION_TELEMETRY__?: {
      renderer: "glb" | "svg";
      deviceTier: "desktop" | "ipad" | "iphone";
      active: boolean;
      activeClip: string | null;
      canvasW: number;
      canvasH: number;
      routeSwoops: number;
      contextLost: boolean;
    };
  }
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function getDeviceTier(width: number): { tier: "desktop" | "ipad" | "iphone"; w: number; h: number } {
  if (width < 768) return { tier: "iphone", w: 120, h: 90 };
  if (width <= 1180) return { tier: "ipad", w: 152, h: 112 };
  return { tier: "desktop", w: 184, h: 136 };
}

/**
 * Global Living White Egret Companion (TCH_EGRET_01_4INF.glb)
 *
 * - Persists across every page navigation without reloading the GLB.
 * - Smaller, delicate, photorealistic scale tailored for Desktop, iPad, and iPhone.
 * - Desktop: follows the pointer with silky spring-damped inertia & 3D banking/heading
 *   (with a trailing offset so it never blocks clicks or text).
 * - iPad & iPhone: glides gracefully along the sky/reading margin reacting to scroll
 *   velocity, taps, and page transitions.
 * - Automatically pauses & hides on /immersive (which has its own 3-Act Egret) and /admin.
 */
export const GlobalEgretCompanion: FC = () => {
  const { pathname } = useLocation();
  const reduce = useReducedMotion() ?? false;

  const isSuppressedRoute =
    pathname === "/" ||
    pathname === "/th" ||
    pathname === "/th/" ||
    pathname === "/immersive" ||
    pathname === "/th/immersive" ||
    pathname.endsWith("/immersive/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/th/admin");

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(!isSuppressedRoute);
  const swoopTimerRef = useRef(0);
  const targetRef = useRef({ x: 0, y: 0, hasPointer: false });
  const scrollEnergyRef = useRef(0);
  const lastRouteRef = useRef(pathname);
  const routeSwoopCountRef = useRef(0);

  const [renderMode, setRenderMode] = useState<"glb" | "svg">("svg");
  const [dims, setDims] = useState(() =>
    typeof window !== "undefined" ? getDeviceTier(window.innerWidth) : { tier: "desktop" as const, w: 184, h: 136 },
  );

  // Sync route visibility & trigger graceful page-transition swoop
  useEffect(() => {
    activeRef.current = !isSuppressedRoute;
    if (window.__TCH_COMPANION_TELEMETRY__) {
      window.__TCH_COMPANION_TELEMETRY__.active = !isSuppressedRoute;
    }

    if (!isSuppressedRoute && pathname !== lastRouteRef.current) {
      lastRouteRef.current = pathname;
      swoopTimerRef.current = 1.15; // 1.15s graceful Flight swoop into the new page
      routeSwoopCountRef.current += 1;
      if (window.__TCH_COMPANION_TELEMETRY__) {
        window.__TCH_COMPANION_TELEMETRY__.routeSwoops = routeSwoopCountRef.current;
      }
      // On touch devices (no mouse pointer), arc gracefully toward upper-right sky of new page
      if (!targetRef.current.hasPointer && typeof window !== "undefined") {
        targetRef.current.x = window.innerWidth * 0.78;
        targetRef.current.y = Math.min(200, window.innerHeight * 0.24);
      }
    }
  }, [pathname, isSuppressedRoute]);

  useEffect(() => {
    if (reduce) return;

    let cancelled = false;
    let isPageVisible = typeof document !== "undefined" ? document.visibilityState !== "hidden" : true;
    let contextLost = false;
    let rafId = 0;

    // Initial resting position in upper-right sky
    const initW = typeof window !== "undefined" ? window.innerWidth : 1440;
    const initH = typeof window !== "undefined" ? window.innerHeight : 900;
    const pos = { x: initW * 0.72, y: Math.min(210, initH * 0.26) };
    targetRef.current.x = pos.x;
    targetRef.current.y = pos.y;
    let smoothYaw = -0.35; // Facing slightly left/forward in 3/4 profile
    let smoothRoll = 0;
    let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;

    type CompanionRuntime = {
      renderer: import("three").WebGLRenderer;
      scene: import("three").Scene;
      camera: import("three").PerspectiveCamera;
      pivot: import("three").Group;
      mixer: import("three").AnimationMixer;
      actions: Map<string, import("three").AnimationAction>;
      currentClip: string;
      lastTimeMs: number;
      dispose: () => void;
    };
    let runtime: CompanionRuntime | null = null;

    const initialTier = getDeviceTier(initW);
    if (typeof window !== "undefined") {
      window.__TCH_COMPANION_TELEMETRY__ = {
        renderer: "svg",
        deviceTier: initialTier.tier,
        active: activeRef.current,
        activeClip: null,
        canvasW: initialTier.w,
        canvasH: initialTier.h,
        routeSwoops: 0,
        contextLost: false,
      };
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pointerType === "pen") {
        targetRef.current.hasPointer = true;
        // Subtle trailing offset so the bird accompanies the cursor without blocking clicks/text
        const padX = e.clientX > window.innerWidth * 0.8 ? -46 : 46;
        const padY = e.clientY < 110 ? 34 : -26;
        targetRef.current.x = clamp(e.clientX + padX, 64, window.innerWidth - 64);
        targetRef.current.y = clamp(e.clientY + padY, 64, window.innerHeight - 64);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      // Gently glide near tapped region with generous margin so it never covers finger/UI
      const offsetX = t.clientX > window.innerWidth * 0.5 ? -54 : 54;
      targetRef.current.x = clamp(t.clientX + offsetX, 58, window.innerWidth - 58);
      targetRef.current.y = clamp(t.clientY - 52, 74, window.innerHeight - 90);
      swoopTimerRef.current = Math.max(swoopTimerRef.current, 0.75);
    };

    const onScroll = () => {
      const sy = window.scrollY;
      const delta = Math.abs(sy - lastScrollY);
      lastScrollY = sy;
      scrollEnergyRef.current = Math.min(1, scrollEnergyRef.current + delta / 220);

      // On iPad/iPhone (no active mouse cursor), float gracefully along right reading margin
      if (!targetRef.current.hasPointer) {
        const wave = Math.sin(sy * 0.0032);
        targetRef.current.x = window.innerWidth * (window.innerWidth < 768 ? 0.8 : 0.84) + wave * 24;
        targetRef.current.y = clamp(window.innerHeight * 0.24 + Math.cos(sy * 0.0024) * 34, 84, window.innerHeight * 0.42);
      }
    };

    const onResize = () => {
      const next = getDeviceTier(window.innerWidth);
      setDims(next);
      if (runtime) {
        runtime.renderer.setSize(next.w, next.h);
        runtime.camera.aspect = next.w / next.h;
        runtime.camera.updateProjectionMatrix();
      }
      if (window.__TCH_COMPANION_TELEMETRY__) {
        window.__TCH_COMPANION_TELEMETRY__.deviceTier = next.tier;
        window.__TCH_COMPANION_TELEMETRY__.canvasW = next.w;
        window.__TCH_COMPANION_TELEMETRY__.canvasH = next.h;
      }
    };

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState !== "hidden";
      if (runtime && isPageVisible) {
        runtime.lastTimeMs = performance.now();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    let lastTickMs = performance.now();

    const tick = (nowMs: number) => {
      if (cancelled) return;

      const dtSec = clamp((nowMs - lastTickMs) / 1000, 0.001, 0.05);
      lastTickMs = nowMs;

      const el = wrapperRef.current;
      const isVisible = activeRef.current && isPageVisible;

      if (el) {
        el.style.opacity = isVisible ? "1" : "0";
      }

      if (isVisible) {
        // Gentle idle breathing drift when hovering still
        const idleDriftX = Math.sin(nowMs * 0.0011) * 8;
        const idleDriftY = Math.cos(nowMs * 0.0015) * 6;
        const tx = targetRef.current.x + idleDriftX;
        const ty = targetRef.current.y + idleDriftY;

        // Silky spring-damped flight inertia
        const followRate = swoopTimerRef.current > 0 ? 5.2 : 3.4;
        const factor = 1 - Math.exp(-followRate * dtSec);
        const dx = tx - pos.x;
        const dy = ty - pos.y;
        pos.x += dx * factor;
        pos.y += dy * factor;

        const speedPx = Math.hypot(dx, dy);
        swoopTimerRef.current = Math.max(0, swoopTimerRef.current - dtSec);
        scrollEnergyRef.current = Math.max(0, scrollEnergyRef.current - dtSec * 1.4);

        // Compute natural 3D heading & wing bank from velocity vector
        const desiredYaw = dx > 12 ? 0.55 : dx < -12 ? -0.55 : smoothYaw * 0.98;
        const desiredRoll = clamp(-dx * 0.0022, -0.28, 0.28);
        smoothYaw = lerp(smoothYaw, desiredYaw, 1 - Math.exp(-4.5 * dtSec));
        smoothRoll = lerp(smoothRoll, desiredRoll, 1 - Math.exp(-5.0 * dtSec));

        const tiltDeg = clamp(dy * 0.06, -12, 12);

        if (el) {
          el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) rotate(${tiltDeg.toFixed(1)}deg)`;
        }

        if (runtime && !contextLost) {
          const isFast = speedPx > 55 || swoopTimerRef.current > 0 || scrollEnergyRef.current > 0.28;
          const desiredClip = isFast ? "Flight" : "Glide";

          if (desiredClip !== runtime.currentClip && runtime.actions.has(desiredClip)) {
            const nextAction = runtime.actions.get(desiredClip)!;
            const prevAction = runtime.actions.get(runtime.currentClip);
            nextAction.enabled = true;
            nextAction.setEffectiveTimeScale(desiredClip === "Flight" ? 1.05 : 0.92);
            nextAction.setEffectiveWeight(1);
            nextAction.reset();
            if (prevAction && prevAction !== nextAction) {
              prevAction.crossFadeTo(nextAction, 0.42, false);
            }
            nextAction.play();
            runtime.currentClip = desiredClip;
            if (window.__TCH_COMPANION_TELEMETRY__) {
              window.__TCH_COMPANION_TELEMETRY__.activeClip = desiredClip;
            }
          }

          runtime.mixer.update(dtSec);

          // Rotate pivot smoothly to face travel direction + subtle pitch & bank
          runtime.pivot.rotation.y = Math.PI * 0.5 + smoothYaw;
          runtime.pivot.rotation.z = smoothRoll;
          runtime.pivot.rotation.x = clamp(dy * 0.0014, -0.18, 0.18);

          runtime.renderer.render(runtime.scene, runtime.camera);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    // Lazy-load Three.js + Photorealistic TCH_EGRET_01_4INF.glb (Works on Desktop, iPad & iPhone!)
    async function initWebGL() {
      try {
        const res = await fetch("/assets/3d/manifest.json", { cache: "no-store" });
        if (!res.ok) return;
        const manifest = (await res.json()) as { glbReady?: boolean; url?: string };
        if (!manifest.glbReady || !manifest.url || cancelled) return;

        const host = hostRef.current;
        if (!host) return;

        const probeCanvas = document.createElement("canvas");
        const probeCtx = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
        if (!probeCtx) return;

        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        if (cancelled || !hostRef.current) return;

        const tierInfo = getDeviceTier(window.innerWidth);
        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "default",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(tierInfo.w, tierInfo.h);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.14;

        const onContextLost = (e: Event) => {
          e.preventDefault();
          contextLost = true;
          if (window.__TCH_COMPANION_TELEMETRY__) {
            window.__TCH_COMPANION_TELEMETRY__.contextLost = true;
            window.__TCH_COMPANION_TELEMETRY__.renderer = "svg";
          }
          setRenderMode("svg");
        };
        const onContextRestored = () => {
          contextLost = false;
          if (window.__TCH_COMPANION_TELEMETRY__) {
            window.__TCH_COMPANION_TELEMETRY__.contextLost = false;
            window.__TCH_COMPANION_TELEMETRY__.renderer = "glb";
          }
          setRenderMode("glb");
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
        renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, tierInfo.w / tierInfo.h, 0.05, 30);
        camera.position.set(0.35, 0.72, 2.55);
        camera.lookAt(0, 0.02, 0);

        // Photorealistic Warm Khao Yai 3-Point Daylight Rig
        const hemi = new THREE.HemisphereLight(0xfefcf8, 0x8d7e71, 1.55);
        const sun = new THREE.DirectionalLight(0xfff9ee, 1.85);
        sun.position.set(3.2, 5.2, 4.2);
        const rim = new THREE.DirectionalLight(0xd8c3a5, 1.05);
        rim.position.set(-3.8, 2.4, -3.2);
        scene.add(hemi, sun, rim);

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
        const normScale = 1.24 / maxDim;

        const pivot = new THREE.Group();
        model.position.copy(center).multiplyScalar(-1);
        pivot.add(model);
        pivot.scale.setScalar(normScale);
        pivot.rotation.y = Math.PI * 0.5;
        scene.add(pivot);

        const mixer = new THREE.AnimationMixer(model);
        const actions = new Map<string, import("three").AnimationAction>();
        for (const clip of gltf.animations) {
          actions.set(clip.name, mixer.clipAction(clip));
        }

        const startAction = actions.get("Glide") || actions.get("Flight");
        const startClipName = actions.has("Glide") ? "Glide" : "Flight";
        if (startAction) {
          startAction.reset().play();
        }

        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        if (window.__TCH_COMPANION_TELEMETRY__) {
          window.__TCH_COMPANION_TELEMETRY__.renderer = "glb";
          window.__TCH_COMPANION_TELEMETRY__.activeClip = startClipName;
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
              mat.dispose();
            }
          });
          renderer.dispose();
          if (host) host.innerHTML = "";
        };

        runtime = {
          renderer,
          scene,
          camera,
          pivot,
          mixer,
          actions,
          currentClip: startClipName,
          lastTimeMs: performance.now(),
          dispose,
        };
        setRenderMode("glb");
      } catch {
        if (!cancelled) setRenderMode("svg");
      }
    }

    void initWebGL();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (runtime) {
        runtime.dispose();
        runtime = null;
      }
    };
  }, [reduce]);

  if (reduce) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid="global-egret-companion"
      data-egret-renderer={renderMode}
      data-device-tier={dims.tier}
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 95,
        pointerEvents: "none",
        opacity: isSuppressedRoute ? 0 : 1,
        transition: "opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform, opacity",
      }}
    >
      <div
        ref={hostRef}
        style={{
          display: renderMode === "glb" ? "block" : "none",
          width: dims.w,
          height: dims.h,
          filter: "drop-shadow(0 10px 14px rgba(74, 59, 52, 0.16))",
        }}
      />

      {renderMode === "svg" && (
        <svg
          width={Math.round(dims.w * 0.58)}
          height={Math.round(dims.h * 0.58)}
          viewBox="0 0 260 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            overflow: "visible",
            filter: "drop-shadow(0 8px 12px rgba(74, 59, 52, 0.14))",
          }}
        >
          <path
            d="M126 78 C 102 64, 64 56, 16 68 C 28 77, 46 84, 62 88 C 44 92, 34 96, 26 102 C 56 104, 88 98, 124 92 Z"
            fill="#F7F2EA"
            stroke="#C4AD8A"
            strokeWidth="0.9"
          />
          <path
            d="M134 78 C 158 64, 196 56, 244 68 C 232 77, 214 84, 198 88 C 216 92, 226 96, 234 102 C 204 104, 172 98, 136 92 Z"
            fill="#F7F2EA"
            stroke="#C4AD8A"
            strokeWidth="0.9"
          />
          <path
            d="M130 44 C 134 52, 138 68, 138 86 C 138 100, 134 110, 130 114 C 126 110, 122 100, 122 86 C 122 68, 126 52, 130 44 Z"
            fill="#EFE7DC"
            stroke="#C4AD8A"
            strokeWidth="0.8"
          />
          <path d="M128.4 36 L 130 18 L 131.6 36 Z" fill="#A49386" />
        </svg>
      )}
    </div>
  );
};
