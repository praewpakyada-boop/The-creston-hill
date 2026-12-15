import { useEffect, useRef, useState } from "react";
import type { FC, MutableRefObject } from "react";
import type { EgretMotionState } from "./EgretGuide";

type GatehouseLandingSceneProps = {
  /** Shared imperative motion ref (progress 0..1 across desktop track + pointerX/Y) */
  motionRef: MutableRefObject<EgretMotionState>;
  /** Start and end of this act in global scroll progress */
  startProgress: number;
  endProgress: number;
  /** Respects prefers-reduced-motion */
  reducedMotion?: boolean;
  /** Thai language flag for accessible alt text */
  isThai?: boolean;
};

declare global {
  interface Window {
    __TCH_GATEHOUSE_TELEMETRY__?: {
      renderer: "webgl" | "fallback";
      egretLoaded: boolean;
      activeClip: string | null;
      localProgress: number;
      egretY: number;
      cameraZ: number;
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
 * Photorealistic 3D Immersive Gatehouse Landing Scene (หน้าป้อมทางเข้าโครงการจริง)
 *
 * Combines:
 * 1. Authentic high-resolution Khao Yai gatehouse photograph with smooth 3D approach zoom & pointer parallax
 * 2. Transparent Three.js WebGL stage calibrated to the exact ground perspective & morning sunlight
 * 3. Invisible THREE.ShadowMaterial ground plane aligned to the real asphalt forecourt so the
 *    3D White Egret (TCH_EGRET_01_4INF.glb) casts a real soft shadow onto the authentic roadway
 *    as it executes Flight -> Glide -> dedicated Landing (3.000s) -> Idle right in front of the guardhouse!
 */
export const GatehouseLandingScene: FC<GatehouseLandingSceneProps> = ({
  motionRef,
  startProgress,
  endProgress,
  reducedMotion = false,
  isThai = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setFallbackMode(true);
      return;
    }

    let cancelled = false;
    let isPageVisible = typeof document !== "undefined" ? document.visibilityState !== "hidden" : true;
    let contextLost = false;
    let rafId = 0;

    type GatehouseRuntime = {
      renderer: import("three").WebGLRenderer;
      scene: import("three").Scene;
      camera: import("three").PerspectiveCamera;
      egretRoot: import("three").Group;
      mixer: import("three").AnimationMixer | null;
      actions: Map<string, import("three").AnimationAction>;
      currentClip: string;
      lastTimeMs: number;
      prevLocal: number;
      egretLoaded: boolean;
      dispose: () => void;
    };

    let runtime: GatehouseRuntime | null = null;

    if (typeof window !== "undefined") {
      window.__TCH_GATEHOUSE_TELEMETRY__ = {
        renderer: "fallback",
        egretLoaded: false,
        activeClip: null,
        localProgress: 0,
        egretY: 3.5,
        cameraZ: 11.5,
        contextLost: false,
        frameSamplesMs: [],
      };
    }

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState !== "hidden";
      if (runtime && isPageVisible) {
        runtime.lastTimeMs = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    async function initScene() {
      const host = hostRef.current;
      if (!host) return;
      // Engineering Review: Prevent hidden desktop WebGL context from consuming resources on mobile/tablet
      if (typeof window !== "undefined" && window.innerWidth <= 960) {
        setFallbackMode(true);
        return;
      }

      const probeCanvas = document.createElement("canvas");
      const probeCtx = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
      if (!probeCtx) {
        setFallbackMode(true);
        return;
      }

      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        if (cancelled || !hostRef.current) return;

        const disposables: Array<{ dispose: () => void }> = [];
        const track = <T extends { dispose: () => void }>(item: T): T => {
          disposables.push(item);
          return item;
        };

        const width = host.clientWidth || window.innerWidth;
        const height = host.clientHeight || window.innerHeight;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const onContextLost = (e: Event) => {
          e.preventDefault();
          contextLost = true;
          if (window.__TCH_GATEHOUSE_TELEMETRY__) {
            window.__TCH_GATEHOUSE_TELEMETRY__.contextLost = true;
            window.__TCH_GATEHOUSE_TELEMETRY__.renderer = "fallback";
          }
          setFallbackMode(true);
        };
        const onContextRestored = () => {
          contextLost = false;
          if (window.__TCH_GATEHOUSE_TELEMETRY__) {
            window.__TCH_GATEHOUSE_TELEMETRY__.contextLost = false;
            window.__TCH_GATEHOUSE_TELEMETRY__.renderer = "webgl";
          }
          setFallbackMode(false);
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
        renderer.domElement.addEventListener("webglcontextrestored", onContextRestored, false);

        const scene = new THREE.Scene();

        // Camera perspective calibrated to the authentic Khao Yai gatehouse photo horizon
        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
        camera.position.set(0, 1.55, 11.2);
        camera.lookAt(0, 0.85, 0);

        // --- Natural Khao Yai Daylight Rig (Matches Authentic Gatehouse Photo) ---
        const hemiLight = new THREE.HemisphereLight(0xdcebff, 0x8f8377, 1.45);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xfff9ee, 2.15);
        sunLight.position.set(10, 18, 12);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.set(1024, 1024);
        sunLight.shadow.camera.near = 2;
        sunLight.shadow.camera.far = 45;
        sunLight.shadow.camera.left = -8;
        sunLight.shadow.camera.right = 8;
        sunLight.shadow.camera.top = 8;
        sunLight.shadow.camera.bottom = -8;
        sunLight.shadow.bias = -0.0005;
        scene.add(sunLight);

        const rimLight = new THREE.DirectionalLight(0xbfd8f5, 0.7);
        rimLight.position.set(-10, 6, -8);
        scene.add(rimLight);

        // --- Invisible Shadow-Catching Forecourt Plane (Projects real 3D shadow onto authentic asphalt photo!) ---
        const shadowPlane = new THREE.Mesh(
          track(new THREE.PlaneGeometry(36, 36)),
          track(new THREE.ShadowMaterial({ opacity: 0.34 })),
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = 0;
        shadowPlane.receiveShadow = true;
        scene.add(shadowPlane);

        // --- In-World Photorealistic 3D White Egret (TCH_EGRET_01_4INF.glb) ---
        const egretRoot = new THREE.Group();
        egretRoot.position.set(2.4, 3.1, 8.2);
        scene.add(egretRoot);

        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        if (window.__TCH_GATEHOUSE_TELEMETRY__) {
          window.__TCH_GATEHOUSE_TELEMETRY__.renderer = "webgl";
        }

        const onResize = () => {
          if (!hostRef.current) return;
          const w = hostRef.current.clientWidth || window.innerWidth;
          const h = hostRef.current.clientHeight || window.innerHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize, { passive: true });

        const dispose = () => {
          window.removeEventListener("resize", onResize);
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
          renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
          if (runtime?.mixer) {
            runtime.mixer.stopAllAction();
          }
          for (const d of disposables) {
            d.dispose();
          }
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
          egretRoot,
          mixer: null,
          actions: new Map(),
          currentClip: "",
          lastTimeMs: performance.now(),
          prevLocal: 0,
          egretLoaded: false,
          dispose,
        };

        // Load validated TCH_EGRET_01_4INF.glb
        const manifestRes = await fetch("/assets/3d/manifest.json", { cache: "no-store" });
        if (manifestRes.ok) {
          const manifest = (await manifestRes.json()) as { glbReady?: boolean; url?: string };
          if (manifest.glbReady && manifest.url && !cancelled && runtime) {
            const loader = new GLTFLoader();
            loader.setMeshoptDecoder(MeshoptDecoder);
            const gltf = await loader.loadAsync(manifest.url);
            if (!cancelled && runtime) {
              const model = gltf.scene;
              model.traverse((child) => {
                const m = child as import("three").Mesh;
                if (m.isMesh) {
                  m.castShadow = true;
                  m.receiveShadow = false;
                }
              });

              const box = new THREE.Box3().setFromObject(model);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const maxDim = Math.max(size.x, size.y, size.z, 0.001);
              const normScale = 1.38 / maxDim;

              const pivot = new THREE.Group();
              // Seat feet cleanly on y = 0 so touchdown meets the real shadow plane
              model.position.set(-center.x, -box.min.y, -center.z);
              pivot.add(model);
              pivot.scale.setScalar(normScale);
              runtime.egretRoot.add(pivot);

              const mixer = new THREE.AnimationMixer(model);
              const actions = new Map<string, import("three").AnimationAction>();
              for (const clip of gltf.animations) {
                const action = mixer.clipAction(clip);
                if (clip.name === "Landing") {
                  action.setLoop(THREE.LoopOnce, 1);
                  action.clampWhenFinished = true;
                }
                actions.set(clip.name, action);
              }

              runtime.mixer = mixer;
              runtime.actions = actions;
              runtime.egretLoaded = true;

              const startAction = actions.get("Flight");
              if (startAction) {
                startAction.reset().play();
                runtime.currentClip = "Flight";
              }

              if (window.__TCH_GATEHOUSE_TELEMETRY__) {
                window.__TCH_GATEHOUSE_TELEMETRY__.egretLoaded = true;
                window.__TCH_GATEHOUSE_TELEMETRY__.activeClip = runtime.currentClip;
              }
            }
          }
        }

        // --- Single Unified 60fps Loop ---
        const tick = (nowMs: number) => {
          if (cancelled || !runtime) return;

          const { progress, pointerX, pointerY } = motionRef.current;
          const isNearAct = progress >= startProgress - 0.06 && progress <= endProgress + 0.15;

          if (isPageVisible && !contextLost && isNearAct) {
            const dtMs = Math.max(0, Math.min(nowMs - runtime.lastTimeMs, 50));
            runtime.lastTimeMs = nowMs;

            const local = clamp01((progress - startProgress) / Math.max(0.001, endProgress - startProgress));

            // 1. Synchronized Photorealistic Backdrop Approach Zoom + Subtle 3D Parallax
            const bgApproach = smoothstep(0.0, 0.85, local);
            if (bgLayerRef.current) {
              const bgScale = lerp(1.02, 1.14, bgApproach);
              const bgX = pointerX * -12;
              const bgY = lerp(-12, 10, bgApproach) + pointerY * -7;
              bgLayerRef.current.style.transform = `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`;
            }

            // 2. Synchronized 3D Camera Perspective Descent
            const camApproach = smoothstep(0.0, 0.78, local);
            const camZ = lerp(11.6, 8.8, camApproach);
            const camY = lerp(2.1, 1.38, camApproach);
            runtime.camera.position.set(pointerX * 0.35, camY - pointerY * 0.14, camZ);
            runtime.camera.lookAt(pointerX * 0.12, lerp(0.95, 0.72, camApproach), 0);

            // 3. Real 3D White Egret Landing Trajectory onto the Real Asphalt Forecourt
            const tFlight = smoothstep(0.0, 0.30, local);
            const tGlide = smoothstep(0.30, 0.50, local);
            const tTouchdown = smoothstep(0.50, 0.80, local);
            const tPoise = smoothstep(0.80, 1.0, local);

            let egretX = 2.4;
            let egretY = 3.0;
            let egretZ = 7.4;
            let egretYaw = Math.PI * 1.16;
            let egretPitch = -0.14;
            let egretRoll = -0.14;

            if (local < 0.30) {
              // Swooping down from upper-right sky into the real gatehouse frame
              egretX = lerp(2.4, 1.15, tFlight);
              egretY = lerp(3.0, 1.65, tFlight);
              egretZ = lerp(7.4, 5.4, tFlight);
              egretYaw = lerp(Math.PI * 1.18, Math.PI * 1.08, tFlight);
              egretPitch = lerp(-0.15, -0.06, tFlight);
              egretRoll = lerp(-0.14, -0.04, tFlight);
            } else if (local < 0.50) {
              // Low final glide directly above the sunlit asphalt road
              egretX = lerp(1.15, 0.45, tGlide);
              egretY = lerp(1.65, 0.72, tGlide);
              egretZ = lerp(5.4, 3.8, tGlide);
              egretYaw = lerp(Math.PI * 1.08, Math.PI * 0.98, tGlide);
              egretPitch = lerp(-0.06, 0.1, tGlide);
              egretRoll = lerp(-0.04, 0.02, tGlide);
            } else if (local < 0.80) {
              // Air-brake flare & touchdown directly onto the asphalt forecourt before the hedge!
              egretX = lerp(0.45, 0.25, tTouchdown);
              egretY = lerp(0.72, 0.0, tTouchdown * tTouchdown);
              egretZ = lerp(3.8, 3.15, tTouchdown);
              // Turn into graceful 3/4 profile facing the real dark-timber guardhouse
              egretYaw = lerp(Math.PI * 0.98, Math.PI * 0.76, tTouchdown);
              egretPitch = lerp(0.14, 0.0, tTouchdown);
              egretRoll = lerp(0.02, 0.0, tTouchdown);
            } else {
              // Standing poised in natural Idle right in front of the real guardhouse
              egretX = 0.25;
              egretY = 0.0;
              egretZ = 3.15;
              egretYaw = lerp(Math.PI * 0.76, Math.PI * 0.72, tPoise);
              egretPitch = 0;
              egretRoll = 0;
            }

            runtime.egretRoot.position.set(egretX, egretY, egretZ);
            runtime.egretRoot.rotation.set(egretPitch, egretYaw, egretRoll);

            // 4. Skeletal AnimationMixer Contract (Sole Owner)
            if (runtime.mixer && runtime.egretLoaded) {
              const desiredClip =
                local < 0.28
                  ? "Flight"
                  : local < 0.46
                    ? "Glide"
                    : local < 0.81
                      ? "Landing"
                      : "Idle";

              if (desiredClip !== runtime.currentClip && runtime.actions.has(desiredClip)) {
                const nextAction = runtime.actions.get(desiredClip)!;
                const prevAction = runtime.currentClip ? runtime.actions.get(runtime.currentClip) : undefined;
                const isReverse = local < runtime.prevLocal;
                const fadeSec = isReverse ? 0.24 : 0.34;

                nextAction.enabled = true;
                nextAction.setEffectiveTimeScale(1);
                nextAction.setEffectiveWeight(1);
                nextAction.reset();
                if (prevAction && prevAction !== nextAction) {
                  prevAction.crossFadeTo(nextAction, fadeSec, false);
                }
                nextAction.play();
                runtime.currentClip = desiredClip;
                if (window.__TCH_GATEHOUSE_TELEMETRY__) {
                  window.__TCH_GATEHOUSE_TELEMETRY__.activeClip = desiredClip;
                }
              }

              if (desiredClip === "Landing") {
                const landingAction = runtime.actions.get("Landing");
                if (landingAction) {
                  const landingT = clamp01((local - 0.46) / (0.81 - 0.46));
                  const clipDuration = landingAction.getClip().duration || 3.0;
                  landingAction.time = landingT * (clipDuration - 0.04);
                  runtime.mixer.update(0);
                }
              } else {
                runtime.mixer.update(dtMs / 1000);
              }
              runtime.prevLocal = local;
            }

            const tRender0 = performance.now();
            runtime.renderer.render(runtime.scene, runtime.camera);
            const renderMs = performance.now() - tRender0;

            if (window.__TCH_GATEHOUSE_TELEMETRY__) {
              window.__TCH_GATEHOUSE_TELEMETRY__.localProgress = Number(local.toFixed(3));
              window.__TCH_GATEHOUSE_TELEMETRY__.egretY = Number(egretY.toFixed(2));
              window.__TCH_GATEHOUSE_TELEMETRY__.cameraZ = Number(camZ.toFixed(2));
              if (window.__TCH_GATEHOUSE_TELEMETRY__.frameSamplesMs.length < 180) {
                window.__TCH_GATEHOUSE_TELEMETRY__.frameSamplesMs.push(Number(renderMs.toFixed(2)));
              }
            }
          } else {
            runtime.lastTimeMs = nowMs;
          }

          rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
      } catch {
        if (!cancelled) setFallbackMode(true);
      }
    }

    void initScene();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (runtime) {
        runtime.dispose();
        runtime = null;
      }
    };
  }, [motionRef, startProgress, endProgress, reducedMotion]);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#EFE7DC]"
      data-testid="gatehouse-landing-3d"
      data-gatehouse-renderer={fallbackMode ? "fallback" : "webgl"}
    >
      {/* Layer 1: Authentic High-Resolution Gatehouse Photograph with 3D Approach Zoom & Parallax */}
      <div
        ref={bgLayerRef}
        className="absolute inset-[-4%] h-[108%] w-[108%] will-change-transform"
      >
        <img
          src="/assets/gatehouse-arrival.webp"
          alt={
            isThai
              ? "ซุ้มประตูและป้อมทางเข้าโครงการเดอะ เครสตัน ฮิลล์ เขาใหญ่"
              : "The Creston Hill Khao Yai main entrance gatehouse"
          }
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Layer 2: Transparent 3D WebGL Stage (Real Shadow-Casting Photorealistic White Egret Landing) */}
      <div
        ref={hostRef}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        style={{ display: fallbackMode ? "none" : "block" }}
      />
    </div>
  );
};
