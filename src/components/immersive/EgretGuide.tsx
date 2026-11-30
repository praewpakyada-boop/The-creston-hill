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
  /** Desktop full 5-act flight path, Home entrance flight, or Mobile floating guide */
  mode?: "desktop" | "homeEntrance" | "mobile";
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

function getTargetClipName(
  progress: number,
  mode: "desktop" | "homeEntrance" | "mobile",
): "Idle" | "Takeoff" | "Flight" | "Glide" | "Landing" {
  if (mode === "homeEntrance") {
    if (progress < 0.08) return "Idle";
    if (progress < 0.36) return "Takeoff";
    if (progress < 0.78) return "Flight";
    return "Glide";
  }
  if (progress < 0.04) return "Idle";
  if (progress < 0.17) return "Takeoff";
  if (progress < 0.68) return "Flight";
  if (progress < 0.88) return "Glide";
  return "Landing";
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
    // Starts cleanly BELOW the headline & subtitle (never overlaps text),
    // takes flight directly INTO the expanding full-frame valley video, then clears the frame.
    const tFlight = smoothstep(0.0, 0.65, progress);
    const tFadeOut = smoothstep(0.72, 0.96, progress);
    const xVw = lerp(0, 14, tFlight);
    const yVh = lerp(8, -14, tFlight);
    const scale = lerp(0.92, 1.18, smoothstep(0.0, 0.55, progress)) * lerp(1, 0.72, tFadeOut);
    const rotateDeg = lerp(0, 8, tFlight);
    const opacity = 1 - tFadeOut;
    const bankX = reducedMotion ? 0 : pointerX * 14;
    const bankY = reducedMotion ? 0 : pointerY * 8;
    return {
      xVw,
      yVh,
      bankX,
      bankY,
      scale,
      rotateDeg,
      opacity,
      leftWingAngle: 0,
      rightWingAngle: 0,
      wingSpanScale: 1,
    };
  }

  // Desktop 5-Act Immersive V4.3
  const p1 = smoothstep(0.0, 0.19, progress);
  const p2 = smoothstep(0.19, 0.36, progress);
  const p3 = smoothstep(0.36, 0.72, progress);
  const p4Exit = smoothstep(0.68, 0.77, progress);
  const p5Enter = smoothstep(0.85, 0.94, progress);

  let xVw = 0;
  let yVh = 9; // Cleanly below "Land for your own home." — zero text overlap!
  let scale = 0.92;
  let rotateDeg = 0;
  let opacity = 1;

  if (progress < 0.19) {
    xVw = lerp(0, 10, p1);
    yVh = lerp(9, -6, p1);
    scale = lerp(0.92, 1.12, p1);
    rotateDeg = lerp(0, 8, p1);
  } else if (progress < 0.36) {
    // Flies gracefully through the right/upper-center of the full-frame 3D atmosphere
    xVw = lerp(10, 16, p2);
    yVh = lerp(-6, -12, p2);
    scale = lerp(1.12, 0.98, p2);
    rotateDeg = lerp(8, -8, p2);
  } else if (progress < 0.69) {
    const wave = Math.sin(p3 * Math.PI * 2);
    xVw = lerp(16, -14, p3);
    yVh = -26 + wave * 5;
    scale = lerp(0.98, 0.82, p3);
    rotateDeg = lerp(-8, 12, p3) + wave * 4;
  } else if (progress < 0.85) {
    xVw = lerp(-14, 52, p4Exit);
    yVh = lerp(-26, -54, p4Exit);
    scale = lerp(0.82, 0.56, p4Exit);
    rotateDeg = lerp(12, 22, p4Exit);
    opacity = 1 - p4Exit;
  } else {
    xVw = lerp(-20, 0, p5Enter);
    yVh = lerp(-14, -26, p5Enter);
    scale = lerp(0.68, 0.54, p5Enter);
    rotateDeg = lerp(10, 0, p5Enter);
    opacity = p5Enter * 0.94;
  }

  const unfurl = smoothstep(0.0, 0.14, progress);
  const glideBeat = reducedMotion ? 0 : Math.sin(progress * Math.PI * 14);
  const bankX = reducedMotion ? 0 : pointerX * 14;
  const bankY = reducedMotion ? 0 : pointerY * 9;
  const bankTilt = reducedMotion ? 0 : pointerX * 5;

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
 * V4.3 Photorealistic White Egret Spatial Guide (TCH_EGRET_01_PHOTO.glb):
 * - Loads the Meshopt-compressed 29,416-triangle rigged Hyper3D White Egret with
 *   5 validated animation clips (Idle, Takeoff, Flight, Glide, Landing).
 * - Automatic SVG fallback when WebGL is unavailable or prefers-reduced-motion is enabled.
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

  // 1. Probe /assets/3d/manifest.json & mount Three.js GLB renderer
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

        const W = 440;
        const H = 320;
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(W, H);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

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
        // Auto-center and normalize scale for consistent framing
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
          const dt = Math.min(clock.getDelta(), 0.05);
          const { progress, pointerX, pointerY } = motionRef.current;

          const desiredClip = getTargetClipName(progress, mode);
          if (desiredClip !== currentClip && actions.has(desiredClip)) {
            const nextAction = actions.get(desiredClip)!;
            const prevAction = currentClip ? actions.get(currentClip) : undefined;
            nextAction.reset().fadeIn(0.38).play();
            if (prevAction && prevAction !== nextAction) prevAction.fadeOut(0.38);
            currentClip = desiredClip;
          }

          mixer.update(dt);

          // Cinematic 3D camera shift: graceful 3/4 standing -> soaring rear-3/4 flight
          const flightBlend = smoothstep(0.04, 0.3, progress);
          const camX = lerp(0.95, 1.35, flightBlend) + pointerX * 0.25;
          const camY = lerp(0.55, 0.95, flightBlend) - pointerY * 0.16;
          const camZ = lerp(2.15, -1.85, flightBlend);
          camera.position.set(camX, camY, camZ);
          camera.lookAt(0, 0.02, 0);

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

        el.style.opacity = pose.opacity.toFixed(3);
        el.style.transform = `translate3d(calc(-50% + ${pose.xVw.toFixed(2)}vw + ${pose.bankX.toFixed(1)}px), calc(-50% + ${pose.yVh.toFixed(2)}vh + ${pose.bankY.toFixed(1)}px), 0) scale(${pose.scale.toFixed(3)}) rotate(${pose.rotateDeg.toFixed(1)}deg)`;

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
        zIndex: mode === "mobile" ? 42 : 34,
        pointerEvents: "none",
        willChange: "transform, opacity",
      }}
    >
      {/* Three.js WebGL Host (Photorealistic TCH_EGRET_01_PHOTO.glb) */}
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
