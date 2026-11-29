import { useEffect, useRef, useState } from "react";
import type { FC, MutableRefObject } from "react";

export type EgretMotionState = {
  progress: number;
  pointerX: number;
  pointerY: number;
};

type EgretGuideProps = {
  /** Ref updated imperatively by native scroll/pointer listeners (zero React re-renders) */
  motionRef: MutableRefObject<EgretMotionState>;
  /** Desktop full 5-act flight path or Mobile floating scroll guide */
  mode?: "desktop" | "mobile";
  /** Respects prefers-reduced-motion */
  reducedMotion?: boolean;
};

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

function getTargetClipName(progress: number): "Idle" | "Takeoff" | "Flight" | "Glide" | "Landing" {
  if (progress < 0.05) return "Idle";
  if (progress < 0.19) return "Takeoff";
  if (progress < 0.68) return "Flight";
  if (progress < 0.88) return "Glide";
  return "Landing";
}

function computeFlightPose(
  progress: number,
  pointerX: number,
  pointerY: number,
  mode: "desktop" | "mobile",
  reducedMotion: boolean,
) {
  if (mode === "mobile") {
    // Mobile: graceful floating White Egret gliding along lower-right horizon (never blocks headline)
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
      scale,
      rotateDeg,
      opacity,
      leftWingAngle: lerp(-24, 0, unfurl) + glideBeat * 8,
      rightWingAngle: lerp(24, 0, unfurl) - glideBeat * 8,
      wingSpanScale: lerp(0.72, 1.0, unfurl),
    };
  }

  const p1 = smoothstep(0.0, 0.19, progress);
  const p2 = smoothstep(0.19, 0.36, progress);
  const p3 = smoothstep(0.36, 0.72, progress);
  const p4Exit = smoothstep(0.68, 0.77, progress);
  const p5Enter = smoothstep(0.85, 0.94, progress);

  let xVw = 0;
  let yVh = 2;
  let scale = 0.94;
  let rotateDeg = 0;
  let opacity = 1;

  if (progress < 0.19) {
    xVw = lerp(0, 4, p1);
    yVh = lerp(2, -10, p1);
    scale = lerp(0.92, 1.08, p1);
    rotateDeg = lerp(0, 12, p1);
  } else if (progress < 0.36) {
    xVw = lerp(4, -14, p2);
    yVh = lerp(-10, -24, p2);
    scale = lerp(1.08, 0.86, p2);
    rotateDeg = lerp(12, -16, p2);
  } else if (progress < 0.69) {
    const wave = Math.sin(p3 * Math.PI * 2);
    xVw = lerp(-14, 26, p3);
    yVh = -26 + wave * 6;
    scale = lerp(0.86, 0.78, p3);
    rotateDeg = lerp(-16, 18, p3) + wave * 5;
  } else if (progress < 0.85) {
    xVw = lerp(26, 58, p4Exit);
    yVh = lerp(-26, -54, p4Exit);
    scale = lerp(0.78, 0.56, p4Exit);
    rotateDeg = lerp(18, 28, p4Exit);
    opacity = 1 - p4Exit;
  } else {
    xVw = lerp(-24, 0, p5Enter);
    yVh = lerp(-14, -27, p5Enter);
    scale = lerp(0.62, 0.44, p5Enter);
    rotateDeg = lerp(14, 0, p5Enter);
    opacity = p5Enter * 0.88;
  }

  const unfurl = smoothstep(0.0, 0.14, progress);
  const glideBeat = reducedMotion ? 0 : Math.sin(progress * Math.PI * 14);
  const bankX = reducedMotion ? 0 : pointerX * 14;
  const bankY = reducedMotion ? 0 : pointerY * 9;
  const bankTilt = reducedMotion ? 0 : pointerX * 6;

  return {
    xVw,
    yVh,
    bankX,
    bankY,
    scale,
    rotateDeg: rotateDeg + bankTilt,
    opacity,
    leftWingAngle: lerp(-28, 0, unfurl) + glideBeat * 7,
    rightWingAngle: lerp(28, 0, unfurl) - glideBeat * 7,
    wingSpanScale: lerp(0.68, 1.0, unfurl),
  };
}

/**
 * V4.2 White Egret Spatial Guide (TCH_EGRET_01):
 * - Automatically mounts Three.js WebGL + GLTFLoader + MeshoptDecoder when
 *   /assets/3d/manifest.json reports glbReady: true for TCH_EGRET_01.glb.
 * - Seamlessly falls back to the sculptural CI-neutral SVG White Egret with
 *   zero React re-renders during scroll/mouse movement.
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

  // 1. Probe /assets/3d/manifest.json & mount Three.js GLB renderer if TCH_EGRET_01.glb is ready
  useEffect(() => {
    if (reducedMotion || mode === "mobile") return;
    let cancelled = false;
    let disposeThree: (() => void) | null = null;

    async function initThreeIfGlbReady() {
      try {
        const res = await fetch("/assets/3d/manifest.json", { cache: "no-store" });
        if (!res.ok) return;
        const manifest = (await res.json()) as { glbReady?: boolean; url?: string };
        if (!manifest.glbReady || !manifest.url || cancelled) return;

        const host = canvasHostRef.current;
        if (!host) return;

        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");

        if (cancelled) return;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(420, 300);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 420 / 300, 0.1, 100);
        camera.position.set(0, 4.4, 2.2);
        camera.lookAt(0, 0, -0.05);

        const hemi = new THREE.HemisphereLight(0xf7f2ea, 0x81736a, 1.35);
        const key = new THREE.DirectionalLight(0xf7f2ea, 1.55);
        key.position.set(3.5, 6.5, 3.0);
        const rim = new THREE.DirectionalLight(0xc4ad8a, 0.9);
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
        scene.add(model);

        const mixer = new THREE.AnimationMixer(model);
        const actions = new Map<string, ReturnType<typeof mixer.clipAction>>();
        for (const clip of gltf.animations) {
          actions.set(clip.name, mixer.clipAction(clip));
        }

        let currentClip = "";
        const clock = new THREE.Clock();

        host.innerHTML = "";
        host.appendChild(renderer.domElement);
        setRenderMode("glb");

        let raf = 0;
        const tick = () => {
          if (cancelled) return;
          const dt = clock.getDelta();
          const { progress, pointerX, pointerY } = motionRef.current;

          const desiredClip = getTargetClipName(progress);
          if (desiredClip !== currentClip && actions.has(desiredClip)) {
            const nextAction = actions.get(desiredClip)!;
            const prevAction = currentClip ? actions.get(currentClip) : undefined;
            nextAction.reset().fadeIn(0.35).play();
            if (prevAction && prevAction !== nextAction) prevAction.fadeOut(0.35);
            currentClip = desiredClip;
          }

          mixer.update(dt);
          model.rotation.y = pointerX * 0.25;
          model.rotation.x = lerp(0.45, 0.12, smoothstep(0, 0.25, progress)) + pointerY * 0.12;
          renderer.render(scene, camera);
          raf = window.requestAnimationFrame(tick);
        };
        raf = window.requestAnimationFrame(tick);

        disposeThree = () => {
          window.cancelAnimationFrame(raf);
          mixer.stopAllAction();
          renderer.dispose();
          if (host) host.innerHTML = "";
        };
      } catch {
        // Gracefully remain on SVG sculptural fallback
        if (!cancelled) setRenderMode("svg");
      }
    }

    void initThreeIfGlbReady();
    return () => {
      cancelled = true;
      if (disposeThree) disposeThree();
    };
  }, [mode, motionRef, reducedMotion]);

  // 2. Imperative 60fps transform loop driven purely by motionRef (ZERO React re-renders)
  useEffect(() => {
    let rafId = 0;
    const updateFrame = () => {
      const el = wrapperRef.current;
      if (el) {
        const { progress, pointerX, pointerY } = motionRef.current;
        const pose = computeFlightPose(progress, pointerX, pointerY, mode, reducedMotion);
        const bx = "bankX" in pose ? pose.bankX ?? 0 : 0;
        const by = "bankY" in pose ? pose.bankY ?? 0 : 0;

        el.style.opacity = pose.opacity.toFixed(3);
        el.style.transform = `translate3d(calc(-50% + ${pose.xVw.toFixed(2)}vw + ${bx.toFixed(1)}px), calc(-50% + ${pose.yVh.toFixed(2)}vh + ${by.toFixed(1)}px), 0) scale(${pose.scale.toFixed(3)}) rotate(${pose.rotateDeg.toFixed(1)}deg)`;

        if (leftWingRef.current) {
          leftWingRef.current.style.transform = `rotate(${pose.leftWingAngle.toFixed(1)}deg) scaleX(${pose.wingSpanScale.toFixed(3)})`;
        }
        if (rightWingRef.current) {
          rightWingRef.current.style.transform = `rotate(${pose.rightWingAngle.toFixed(1)}deg) scaleX(${pose.wingSpanScale.toFixed(3)})`;
        }
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(updateFrame);
      }
    };

    updateFrame();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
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
        zIndex: mode === "mobile" ? 42 : 32,
        pointerEvents: "none",
        willChange: "transform, opacity",
      }}
    >
      {/* Three.js WebGL Host (activates automatically when TCH_EGRET_01.glb is ready) */}
      <div
        ref={canvasHostRef}
        style={{
          display: renderMode === "glb" ? "block" : "none",
          width: 420,
          height: 300,
          filter: "drop-shadow(0 18px 24px rgba(74, 59, 52, 0.14))",
        }}
      />

      {/* Sculptural Architectural Neutrals SVG Fallback (Strictly 9 CI Neutrals) */}
      {renderMode === "svg" && (
        <svg
          width="260"
          height="180"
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

          {/* Left Articulated Wing */}
          <g ref={leftWingRef} style={{ transformOrigin: "126px 80px" }}>
            <path
              d="M126 78 C 102 64, 64 56, 16 68 C 28 77, 46 84, 62 88 C 44 92, 34 96, 26 102 C 56 104, 88 98, 124 92 Z"
              fill={`url(#egretWingL-${mode})`}
              stroke="#C4AD8A"
              strokeWidth="0.75"
              strokeOpacity="0.7"
            />
            <path
              d="M118 82 C 92 75, 62 72, 32 76 M116 86 C 92 84, 66 84, 42 90"
              stroke="#D8D0C5"
              strokeWidth="0.6"
              strokeLinecap="round"
            />
          </g>

          {/* Right Articulated Wing */}
          <g ref={rightWingRef} style={{ transformOrigin: "134px 80px" }}>
            <path
              d="M134 78 C 158 64, 196 56, 244 68 C 232 77, 214 84, 198 88 C 216 92, 226 96, 234 102 C 204 104, 172 98, 136 92 Z"
              fill={`url(#egretWingR-${mode})`}
              stroke="#C4AD8A"
              strokeWidth="0.75"
              strokeOpacity="0.7"
            />
            <path
              d="M142 82 C 168 75, 198 72, 228 76 M144 86 C 168 84, 194 84, 218 90"
              stroke="#D8D0C5"
              strokeWidth="0.6"
              strokeLinecap="round"
            />
          </g>

          {/* Trailing Slender Legs */}
          <path
            d="M127 112 L 125 154 M133 112 L 135 154"
            stroke="#5D4B43"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* Tail Plume */}
          <path
            d="M124 102 L 130 124 L 136 102 Z"
            fill="#EFE7DC"
            stroke="#C4AD8A"
            strokeWidth="0.6"
            strokeOpacity="0.6"
          />

          {/* Body & S-Neck */}
          <path
            d="M130 44 C 134 52, 138 68, 138 86 C 138 100, 134 110, 130 114 C 126 110, 122 100, 122 86 C 122 68, 126 52, 130 44 Z"
            fill={`url(#egretBody-${mode})`}
            stroke="#C4AD8A"
            strokeWidth="0.7"
            strokeOpacity="0.65"
          />

          {/* Head & Champagne-Walnut Beak */}
          <ellipse cx="130" cy="41" rx="4.2" ry="6.2" fill="#F7F2EA" stroke="#C4AD8A" strokeWidth="0.6" />
          <path d="M128.4 36 L 130 18 L 131.6 36 Z" fill="#A49386" />
        </svg>
      )}
    </div>
  );
};
