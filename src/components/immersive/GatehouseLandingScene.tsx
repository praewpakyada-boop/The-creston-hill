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
 * Real 3D Immersive Gatehouse Landing Scene (ป้อมหน้าโครงการ เดอะ เครสตัน ฮิลล์)
 *
 * Upgraded architectural realism:
 * - Full-frame balanced composition keeping bright Khao Yai sky behind the top logo
 * - Double-tiered dark-walnut timber pitched-roof Guardhouse Pavilion with warm soffit lighting
 * - Lush organic manicured hedge island with foliage canopy clusters & river boulders
 * - Flanking dressed-stone entrance walls with "THE CRESTON HILL" champagne plaques & bell piers
 * - Background Clubhouse / Sales Gallery silhouette along the inner avenue
 * - Soft feathered Norfolk pine silhouettes & organic layered Khao Yai mountain ridges
 * - In-world Photorealistic 3D White Egret (TCH_EGRET_01_4INF.glb) sweeping in from the right sky,
 *   executing Flight -> Glide -> dedicated Landing (3.000s) -> serene Idle touchdown right on
 *   the sunlit arrival forecourt in front of the guardhouse!
 */
export const GatehouseLandingScene: FC<GatehouseLandingSceneProps> = ({
  motionRef,
  startProgress,
  endProgress,
  reducedMotion = false,
  isThai = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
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
        egretY: 5.5,
        cameraZ: 25,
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
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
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
        scene.background = new THREE.Color(0xdce6ef);
        scene.fog = new THREE.FogExp2(0xefe7dc, 0.0085);

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 280);
        camera.position.set(1.2, 6.2, 25.5);

        // --- Procedural High-Craft Architectural Textures ---
        const makeSkyAndMountainTexture = () => {
          const c = document.createElement("canvas");
          c.width = 1024;
          c.height = 512;
          const ctx = c.getContext("2d")!;

          // Crisp sunlit Khao Yai morning sky -> soft Pearl Ivory mist at horizon
          const grad = ctx.createLinearGradient(0, 0, 0, 512);
          grad.addColorStop(0.0, "#6E96C2");
          grad.addColorStop(0.24, "#A7C4DF");
          grad.addColorStop(0.46, "#E3EAF0");
          grad.addColorStop(0.62, "#F5EFE6");
          grad.addColorStop(1.0, "#EFE7DC");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 1024, 512);

          // Soft sunlit morning clouds
          ctx.fillStyle = "rgba(255, 253, 248, 0.42)";
          for (let i = 0; i < 18; i++) {
            const cx = (i * 113 + 40) % 1024;
            const cy = 95 + (i % 4) * 32;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 78 + (i % 3) * 38, 13 + (i % 2) * 8, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Organic layered Khao Yai mountain range silhouettes painted into the sky dome
          const drawRidge = (baseY: number, amp: number, freq: number, phase: number, color: string) => {
            ctx.beginPath();
            ctx.moveTo(0, 512);
            for (let x = 0; x <= 1024; x += 4) {
              const t = (x / 1024) * Math.PI * 2;
              const y =
                baseY -
                Math.sin(t * freq + phase) * amp -
                Math.sin(t * freq * 2.3 + phase * 1.7) * (amp * 0.42) -
                Math.cos(t * freq * 4.7 + phase * 0.6) * (amp * 0.16);
              ctx.lineTo(x, y);
            }
            ctx.lineTo(1024, 512);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
          };

          drawRidge(258, 42, 2, 0.4, "rgba(130, 152, 152, 0.52)");
          drawRidge(272, 34, 3, 1.8, "rgba(104, 126, 118, 0.68)");
          drawRidge(286, 26, 4, 3.1, "rgba(86, 107, 94, 0.78)");

          const tex = track(new THREE.CanvasTexture(c));
          tex.colorSpace = THREE.SRGBColorSpace;
          return tex;
        };

        const makeRoadTexture = () => {
          const c = document.createElement("canvas");
          c.width = 512;
          c.height = 512;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "#7D7872";
          ctx.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 8000; i++) {
            const x = (i * 193) % 512;
            const y = (i * 317) % 512;
            const shade = 112 + ((i * 29) % 30);
            ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 7})`;
            ctx.fillRect(x, y, 2, 2);
          }
          ctx.fillStyle = "rgba(214, 181, 118, 0.45)";
          ctx.fillRect(0, 398, 512, 5);
          ctx.fillRect(0, 410, 512, 5);
          ctx.fillStyle = "rgba(247, 242, 234, 0.42)";
          for (let x = 128; x < 384; x += 26) {
            ctx.fillRect(x, 430, 12, 60);
          }
          const tex = track(new THREE.CanvasTexture(c));
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        };

        const makeFoliageTexture = (baseHex: string, lightHex: string, darkHex: string) => {
          const c = document.createElement("canvas");
          c.width = 256;
          c.height = 256;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = baseHex;
          ctx.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 2200; i++) {
            const x = (i * 97) % 256;
            const y = (i * 151) % 256;
            const r = 1.5 + (i % 4);
            ctx.fillStyle = i % 3 === 0 ? lightHex : darkHex;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
          const tex = track(new THREE.CanvasTexture(c));
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(3, 2);
          return tex;
        };

        const makePlaqueTexture = () => {
          const c = document.createElement("canvas");
          c.width = 512;
          c.height = 160;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "#3E322C";
          ctx.fillRect(0, 0, 512, 160);
          ctx.strokeStyle = "#C4AD8A";
          ctx.lineWidth = 3;
          ctx.strokeRect(12, 12, 488, 136);
          ctx.fillStyle = "#F7F2EA";
          ctx.font = "500 32px Georgia, serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("THE CRESTON HILL", 256, 72);
          ctx.fillStyle = "#C4AD8A";
          ctx.font = "400 15px sans-serif";
          ctx.fillText("K H A O   Y A I   ·   P R I V A T E   E S T A T E", 256, 114);
          const tex = track(new THREE.CanvasTexture(c));
          tex.colorSpace = THREE.SRGBColorSpace;
          return tex;
        };

        // --- Lighting (Warm Khao Yai Morning Sun + Bright Sky Bounce) ---
        const hemiLight = new THREE.HemisphereLight(0xf3f7fc, 0x8a7d70, 1.3);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xfff7ea, 2.2);
        sunLight.position.set(16, 26, 20);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.set(2048, 2048);
        sunLight.shadow.camera.near = 2;
        sunLight.shadow.camera.far = 95;
        sunLight.shadow.camera.left = -26;
        sunLight.shadow.camera.right = 26;
        sunLight.shadow.camera.top = 26;
        sunLight.shadow.camera.bottom = -20;
        sunLight.shadow.bias = -0.0004;
        scene.add(sunLight);

        const fillLight = new THREE.DirectionalLight(0xd9e6f4, 0.65);
        fillLight.position.set(-18, 12, -10);
        scene.add(fillLight);

        // --- Sky & Organic Mountain Dome ---
        const skyGeo = track(new THREE.SphereGeometry(195, 40, 24));
        const skyMat = track(
          new THREE.MeshBasicMaterial({
            map: makeSkyAndMountainTexture(),
            side: THREE.BackSide,
            fog: false,
          }),
        );
        scene.add(new THREE.Mesh(skyGeo, skyMat));

        // --- Shared Architectural Materials ---
        const darkTimberMat = track(
          new THREE.MeshStandardMaterial({ color: 0x3c2f29, roughness: 0.76, metalness: 0.08 }),
        );
        const warmWalnutMat = track(
          new THREE.MeshStandardMaterial({ color: 0x5c473d, roughness: 0.72, metalness: 0.06 }),
        );
        const roofMetalMat = track(
          new THREE.MeshStandardMaterial({ color: 0x2f2622, roughness: 0.54, metalness: 0.34 }),
        );
        const smokedGlassMat = track(
          new THREE.MeshStandardMaterial({
            color: 0x2a3236,
            roughness: 0.14,
            metalness: 0.72,
            transparent: true,
            opacity: 0.86,
          }),
        );
        const warmGlowMat = track(
          new THREE.MeshStandardMaterial({
            color: 0xf7e7ca,
            emissive: 0xe6be82,
            emissiveIntensity: 0.65,
            roughness: 0.4,
          }),
        );
        const limestoneMat = track(
          new THREE.MeshStandardMaterial({ color: 0xeae3d7, roughness: 0.85, metalness: 0.02 }),
        );
        const dressedStoneMat = track(
          new THREE.MeshStandardMaterial({ color: 0x9f9285, roughness: 0.9, metalness: 0.02 }),
        );
        const hedgeMat = track(
          new THREE.MeshStandardMaterial({
            map: makeFoliageTexture("#687B35", "#869A48", "#4D5E24"),
            roughness: 0.94,
            metalness: 0.0,
          }),
        );
        const lawnMat = track(
          new THREE.MeshStandardMaterial({
            map: makeFoliageTexture("#748648", "#879958", "#61723A"),
            roughness: 0.96,
            metalness: 0.0,
          }),
        );
        const pineDarkMat = track(
          new THREE.MeshStandardMaterial({
            map: makeFoliageTexture("#2F462A", "#425F3B", "#21331E"),
            roughness: 0.92,
            metalness: 0.0,
          }),
        );
        const pineMidMat = track(
          new THREE.MeshStandardMaterial({
            map: makeFoliageTexture("#3E5A36", "#537349", "#2D4227"),
            roughness: 0.9,
            metalness: 0.0,
          }),
        );
        const trunkMat = track(
          new THREE.MeshStandardMaterial({ color: 0x4b3c33, roughness: 0.92, metalness: 0.0 }),
        );
        const plaqueMat = track(
          new THREE.MeshStandardMaterial({ map: makePlaqueTexture(), roughness: 0.42, metalness: 0.25 }),
        );

        // --- Ground, Lawn & Paved Arrival Avenue ---
        const terrain = new THREE.Mesh(track(new THREE.PlaneGeometry(340, 340)), lawnMat);
        terrain.rotation.x = -Math.PI / 2;
        terrain.position.y = -0.02;
        terrain.receiveShadow = true;
        scene.add(terrain);

        const roadMat = track(
          new THREE.MeshStandardMaterial({ map: makeRoadTexture(), roughness: 0.88, metalness: 0.02 }),
        );
        const forecourtRoad = new THREE.Mesh(track(new THREE.PlaneGeometry(52, 32)), roadMat);
        forecourtRoad.rotation.x = -Math.PI / 2;
        forecourtRoad.position.set(0, 0.01, 14.5);
        forecourtRoad.receiveShadow = true;
        scene.add(forecourtRoad);

        const innerDrive = new THREE.Mesh(
          track(new THREE.PlaneGeometry(18, 52)),
          track(new THREE.MeshStandardMaterial({ color: 0x807a74, roughness: 0.88 })),
        );
        innerDrive.rotation.x = -Math.PI / 2;
        innerDrive.position.set(0, 0.005, -20);
        innerDrive.receiveShadow = true;
        scene.add(innerDrive);

        const buildGableRoof = (
          widthX: number,
          lengthZ: number,
          ridgeH: number,
          thickness: number,
          mat: import("three").Material,
        ) => {
          const roofGroup = new THREE.Group();
          const halfW = widthX / 2;
          const slopeLen = Math.hypot(halfW, ridgeH) + 0.14;
          const angle = Math.atan2(ridgeH, halfW);

          const leftPlane = new THREE.Mesh(track(new THREE.BoxGeometry(slopeLen, thickness, lengthZ)), mat);
          leftPlane.position.set(-halfW / 2, ridgeH / 2, 0);
          leftPlane.rotation.z = angle;
          leftPlane.castShadow = true;
          leftPlane.receiveShadow = true;

          const rightPlane = new THREE.Mesh(track(new THREE.BoxGeometry(slopeLen, thickness, lengthZ)), mat);
          rightPlane.position.set(halfW / 2, ridgeH / 2, 0);
          rightPlane.rotation.z = -angle;
          rightPlane.castShadow = true;
          rightPlane.receiveShadow = true;

          const ridge = new THREE.Mesh(
            track(new THREE.BoxGeometry(0.18, 0.22, lengthZ + 0.1)),
            darkTimberMat,
          );
          ridge.position.set(0, ridgeH + 0.03, 0);
          ridge.castShadow = true;

          roofGroup.add(leftPlane, rightPlane, ridge);
          return roofGroup;
        };

        // =========================================================================
        // 1. AUTHENTIC DOUBLE-TIERED DARK-TIMBER GUARDHOUSE (ป้อมหน้าโครงการ)
        // =========================================================================
        const guardhouse = new THREE.Group();
        guardhouse.position.set(0, 0, 0);

        const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.35, 5.4)), dressedStoneMat);
        plinth.position.set(0, 0.175, 0);
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        guardhouse.add(plinth);

        const boothCore = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 3.1, 4.4)), smokedGlassMat);
        boothCore.position.set(0, 1.9, 0);
        boothCore.castShadow = true;
        guardhouse.add(boothCore);

        const boothGlow = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 2.1, 3.2)), warmGlowMat);
        boothGlow.position.set(0, 1.85, 0);
        guardhouse.add(boothGlow);

        const colGeo = track(new THREE.BoxGeometry(0.21, 4.1, 0.21));
        const colPositions: Array<[number, number]> = [
          [-1.4, -2.2],
          [1.4, -2.2],
          [-1.4, 0],
          [1.4, 0],
          [-1.4, 2.2],
          [1.4, 2.2],
          [-0.48, 2.22],
          [0.48, 2.22],
        ];
        for (const [cx, cz] of colPositions) {
          const col = new THREE.Mesh(colGeo, darkTimberMat);
          col.position.set(cx, 2.15, cz);
          col.castShadow = true;
          col.receiveShadow = true;
          guardhouse.add(col);
        }

        const beamGeo = track(new THREE.BoxGeometry(3.3, 0.2, 0.2));
        for (const bz of [-2.2, 0, 2.2]) {
          const beam = new THREE.Mesh(beamGeo, darkTimberMat);
          beam.position.set(0, 3.5, bz);
          beam.castShadow = true;
          guardhouse.add(beam);
        }

        const lowerRoof = buildGableRoof(7.0, 6.3, 2.25, 0.14, roofMetalMat);
        lowerRoof.position.set(0, 3.05, 0);
        guardhouse.add(lowerRoof);

        const upperTowerGlass = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 2.0, 4.1)), smokedGlassMat);
        upperTowerGlass.position.set(0, 5.05, -0.1);
        upperTowerGlass.castShadow = true;
        guardhouse.add(upperTowerGlass);

        const upperMullionGeo = track(new THREE.BoxGeometry(0.15, 2.2, 0.15));
        for (const mx of [-1.02, -0.34, 0.34, 1.02]) {
          for (const mz of [1.98, -2.18]) {
            const mullion = new THREE.Mesh(upperMullionGeo, darkTimberMat);
            mullion.position.set(mx, 5.1, mz);
            mullion.castShadow = true;
            guardhouse.add(mullion);
          }
        }

        const upperRoof = buildGableRoof(4.1, 5.0, 1.45, 0.13, roofMetalMat);
        upperRoof.position.set(0, 5.85, -0.1);
        guardhouse.add(upperRoof);

        const soffitLight = new THREE.PointLight(0xffdfad, 2.4, 14, 1.6);
        soffitLight.position.set(0, 3.35, 2.45);
        guardhouse.add(soffitLight);

        scene.add(guardhouse);

        // =========================================================================
        // 2. ORGANIC MANICURED HEDGE ISLAND & RIVER BOULDERS
        // =========================================================================
        const islandCurb = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.2, 3.0)), limestoneMat);
        islandCurb.position.set(0, 0.1, 4.45);
        islandCurb.castShadow = true;
        islandCurb.receiveShadow = true;
        scene.add(islandCurb);

        // Core manicured shrub base + organic rounded foliage pillows so edges feel natural
        const hedgeCore = new THREE.Mesh(track(new THREE.BoxGeometry(4.95, 0.62, 2.25)), hedgeMat);
        hedgeCore.position.set(0, 0.48, 4.45);
        hedgeCore.castShadow = true;
        hedgeCore.receiveShadow = true;
        scene.add(hedgeCore);

        const shrubGeo = track(new THREE.SphereGeometry(0.46, 12, 10));
        for (let ix = -2.15; ix <= 2.15; ix += 0.62) {
          for (let iz = 3.55; iz <= 5.35; iz += 0.6) {
            const tuft = new THREE.Mesh(shrubGeo, hedgeMat);
            const jitter = Math.sin(ix * 4.3 + iz * 2.7) * 0.06;
            tuft.position.set(ix, 0.68 + jitter, iz);
            tuft.scale.set(1.15, 0.58, 1.05);
            tuft.castShadow = true;
            tuft.receiveShadow = true;
            scene.add(tuft);
          }
        }

        const boulderGeo = track(new THREE.DodecahedronGeometry(0.52, 2));
        const boulderSpecs: Array<[number, number, number, number]> = [
          [-1.1, 0.52, 3.32, 1.02],
          [0.05, 0.6, 3.22, 1.2],
          [1.12, 0.48, 3.38, 0.9],
        ];
        for (const [bx, by, bz, bs] of boulderSpecs) {
          const rock = new THREE.Mesh(boulderGeo, dressedStoneMat);
          rock.position.set(bx, by, bz);
          rock.scale.set(bs * 1.15, bs * 0.68, bs * 0.88);
          rock.rotation.set(0.3, bx, 0.2);
          rock.castShadow = true;
          rock.receiveShadow = true;
          scene.add(rock);
        }

        // =========================================================================
        // 3. CROSS-BRACED TIMBER ENTRANCE GATES
        // =========================================================================
        const buildGateBarrier = (centerX: number) => {
          const gate = new THREE.Group();
          gate.position.set(centerX, 0, 2.1);

          const topRail = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.1, 0.1)), darkTimberMat);
          topRail.position.y = 1.0;
          const botRail = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.1, 0.1)), darkTimberMat);
          botRail.position.y = 0.25;
          gate.add(topRail, botRail);

          for (const px of [-1.65, -0.58, 0.58, 1.65]) {
            const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.9, 0.1)), darkTimberMat);
            post.position.set(px, 0.6, 0);
            post.castShadow = true;
            gate.add(post);
          }

          const panel = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.64, 0.08)), warmWalnutMat);
          panel.position.set(0, 0.62, 0);
          panel.castShadow = true;
          gate.add(panel);

          const braceGeo = track(new THREE.BoxGeometry(1.22, 0.07, 0.07));
          for (const bayX of [-1.12, 1.12]) {
            const b1 = new THREE.Mesh(braceGeo, darkTimberMat);
            b1.position.set(bayX, 0.62, 0);
            b1.rotation.z = 0.62;
            const b2 = new THREE.Mesh(braceGeo, darkTimberMat);
            b2.position.set(bayX, 0.62, 0);
            b2.rotation.z = -0.62;
            gate.add(b1, b2);
          }

          scene.add(gate);
        };
        buildGateBarrier(-4.2);
        buildGateBarrier(4.2);

        // =========================================================================
        // 4. FLANKING DRESSED-STONE ENTRANCE MONUMENT WALLS & BELL PEDESTALS
        // =========================================================================
        const buildMonumentWing = (side: -1 | 1) => {
          const wing = new THREE.Group();
          wing.position.set(side * 10.6, 0, 2.8);
          wing.rotation.y = side * -0.1;

          const base = new THREE.Mesh(track(new THREE.BoxGeometry(7.0, 0.45, 2.1)), limestoneMat);
          base.position.set(0, 0.225, 0);
          base.castShadow = true;
          base.receiveShadow = true;
          wing.add(base);

          const trimHedge = new THREE.Mesh(track(new THREE.BoxGeometry(6.3, 0.34, 1.5)), hedgeMat);
          trimHedge.position.set(0, 0.6, 0.15);
          trimHedge.castShadow = true;
          wing.add(trimHedge);

          const wall = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 1.9, 0.48)), darkTimberMat);
          wall.position.set(0, 1.4, -0.2);
          wall.castShadow = true;
          wall.receiveShadow = true;
          wing.add(wall);

          const plaque = new THREE.Mesh(track(new THREE.PlaneGeometry(3.5, 1.08)), plaqueMat);
          plaque.position.set(0, 1.44, 0.06);
          wing.add(plaque);

          const pier = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 2.65, 1.15)), dressedStoneMat);
          pier.position.set(side * 3.1, 1.32, -0.2);
          pier.castShadow = true;
          pier.receiveShadow = true;
          wing.add(pier);

          const ped = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 2.0, 1.08)), warmWalnutMat);
          ped.position.set(side * -3.75, 1.0, 1.25);
          ped.castShadow = true;
          wing.add(ped);

          const lanternFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.68, 0.98)), smokedGlassMat);
          lanternFrame.position.set(side * -3.75, 2.32, 1.25);
          wing.add(lanternFrame);

          scene.add(wing);
        };
        buildMonumentWing(-1);
        buildMonumentWing(1);

        // =========================================================================
        // 5. BACKGROUND ARCHITECTURAL CLUBHOUSE / SALES GALLERY
        // =========================================================================
        const clubhouse = new THREE.Group();
        clubhouse.position.set(5.8, 0, -18.5);
        clubhouse.rotation.y = -0.14;

        const clubBody = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 5.2, 9.5)), warmWalnutMat);
        clubBody.position.set(0, 2.6, 0);
        clubBody.castShadow = true;
        clubBody.receiveShadow = true;
        clubhouse.add(clubBody);

        const clubRoof = buildGableRoof(13.2, 10.6, 3.1, 0.18, roofMetalMat);
        clubRoof.position.set(0, 5.05, 0);
        clubhouse.add(clubRoof);

        const winGeo = track(new THREE.BoxGeometry(1.1, 1.4, 0.12));
        for (const wx of [-3.6, -1.2, 1.2, 3.6]) {
          const win = new THREE.Mesh(winGeo, smokedGlassMat);
          win.position.set(wx, 3.25, 4.76);
          clubhouse.add(win);
        }
        scene.add(clubhouse);

        // =========================================================================
        // 6. ORGANIC FEATHERED NORFOLK PINES (Smooth Conical Tiered Boughs)
        // =========================================================================
        const buildNorfolkPine = (x: number, z: number, heightScale: number) => {
          const tree = new THREE.Group();
          tree.position.set(x, 0, z);

          const trunkH = 12.2 * heightScale;
          const trunk = new THREE.Mesh(
            track(new THREE.CylinderGeometry(0.1 * heightScale, 0.22 * heightScale, trunkH, 10)),
            trunkMat,
          );
          trunk.position.y = trunkH / 2;
          trunk.castShadow = true;
          tree.add(trunk);

          const tiers = 11;
          for (let i = 0; i < tiers; i++) {
            const frac = i / (tiers - 1);
            const r = lerp(1.85, 0.34, frac) * heightScale;
            const h = lerp(2.0, 1.15, frac) * heightScale;
            const cone = new THREE.Mesh(
              track(new THREE.ConeGeometry(r, h, 14)),
              i % 2 === 0 ? pineDarkMat : pineMidMat,
            );
            cone.position.y = (2.6 + frac * 10.6) * heightScale;
            cone.rotation.y = i * 0.7;
            cone.castShadow = true;
            cone.receiveShadow = true;
            tree.add(cone);
          }
          scene.add(tree);
        };

        // Symmetrical Khao Yai Norfolk pine framing (keeping center sky open behind top logo!)
        buildNorfolkPine(-11.4, -1.0, 1.32);
        buildNorfolkPine(11.6, -1.2, 1.38);
        buildNorfolkPine(-5.6, -8.5, 0.98);
        buildNorfolkPine(-4.0, -10.5, 0.82);
        buildNorfolkPine(6.2, -9.2, 1.02);
        buildNorfolkPine(8.0, -11.4, 0.88);
        buildNorfolkPine(-18.2, -5.0, 1.12);
        buildNorfolkPine(18.5, -5.5, 1.16);

        // =========================================================================
        // 7. IN-WORLD 3D PHOTOREALISTIC WHITE EGRET (TCH_EGRET_01_4INF.glb)
        // =========================================================================
        const egretRoot = new THREE.Group();
        egretRoot.position.set(3.2, 4.8, 17.8);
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

        // Load TCH_EGRET_01_4INF.glb into the 3D Gatehouse World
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
                  m.receiveShadow = true;
                }
              });

              const box = new THREE.Box3().setFromObject(model);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const maxDim = Math.max(size.x, size.y, size.z, 0.001);
              const normScale = 1.65 / maxDim;

              const pivot = new THREE.Group();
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
          const isNearAct = progress >= startProgress - 0.05 && progress <= endProgress + 0.05;

          if (isPageVisible && !contextLost && isNearAct) {
            const dtMs = Math.max(0, Math.min(nowMs - runtime.lastTimeMs, 50));
            runtime.lastTimeMs = nowMs;

            const local = clamp01((progress - startProgress) / Math.max(0.001, endProgress - startProgress));

            // ---------------------------------------------------------------
            // 1. 3D CAMERA SWOOP: High Aerial Approach -> Heroic Gatehouse Framing
            //    (Settled at z=16.5 so entire double-tiered guardhouse + bright sky
            //     stay cleanly framed below the top PrimaryLogo!)
            // ---------------------------------------------------------------
            const camApproach = smoothstep(0.0, 0.72, local);
            const camSettle = smoothstep(0.72, 1.0, local);

            const baseCamX = lerp(1.4, 0.25, camApproach) + lerp(0.0, -0.35, camSettle);
            const baseCamY = lerp(6.4, 2.55, camApproach) + lerp(0.0, -0.18, camSettle);
            const baseCamZ = lerp(25.5, 16.8, camApproach) + lerp(0.0, -0.65, camSettle);

            runtime.camera.position.set(
              baseCamX + pointerX * 0.9,
              baseCamY - pointerY * 0.35,
              baseCamZ,
            );

            const lookY = lerp(2.55, 3.25, camApproach);
            const lookZ = lerp(1.0, 0.0, camApproach);
            runtime.camera.lookAt(pointerX * 0.28, lookY, lookZ);

            // ---------------------------------------------------------------
            // 2. 3D EGRET LANDING TRAJECTORY (Sweeping in from Right Sky -> Forecourt)
            // ---------------------------------------------------------------
            const tFlight = smoothstep(0.0, 0.28, local);
            const tGlide = smoothstep(0.28, 0.48, local);
            const tTouchdown = smoothstep(0.48, 0.78, local);
            const tPoise = smoothstep(0.78, 1.0, local);

            let egretX = 3.2;
            let egretY = 4.9;
            let egretZ = 18.2;
            let egretYaw = Math.PI * 1.12;
            let egretPitch = -0.15;
            let egretRoll = -0.14;

            if (local < 0.28) {
              // Sweeping in from upper-right sky clearly visible beside the narration box
              egretX = lerp(3.2, 1.85, tFlight);
              egretY = lerp(4.9, 2.75, tFlight);
              egretZ = lerp(18.2, 13.0, tFlight);
              egretYaw = lerp(Math.PI * 1.14, Math.PI * 1.06, tFlight);
              egretPitch = lerp(-0.16, -0.08, tFlight);
              egretRoll = lerp(-0.16, -0.05, tFlight);
            } else if (local < 0.48) {
              // Final glide over the arrival forecourt directly toward the guardhouse
              egretX = lerp(1.85, 1.05, tGlide);
              egretY = lerp(2.75, 1.18, tGlide);
              egretZ = lerp(13.0, 9.6, tGlide);
              egretYaw = lerp(Math.PI * 1.06, Math.PI * 1.0, tGlide);
              egretPitch = lerp(-0.08, 0.1, tGlide);
              egretRoll = lerp(-0.05, 0.03, tGlide);
            } else if (local < 0.78) {
              // Air-brake flare & touchdown onto the sunlit paved forecourt in front of the hedge!
              egretX = lerp(1.05, 0.85, tTouchdown);
              egretY = lerp(1.18, 0.02, tTouchdown * tTouchdown);
              egretZ = lerp(9.6, 8.15, tTouchdown);
              // Turn into graceful 3/4 architectural profile facing the guardhouse
              egretYaw = lerp(Math.PI * 1.0, Math.PI * 0.78, tTouchdown);
              egretPitch = lerp(0.16, 0.0, tTouchdown);
              egretRoll = lerp(0.03, 0.0, tTouchdown);
            } else {
              // Landed & standing poised in Idle right in front of the guardhouse
              egretX = 0.85;
              egretY = 0.02;
              egretZ = 8.15;
              egretYaw = lerp(Math.PI * 0.78, Math.PI * 0.72, tPoise);
              egretPitch = 0;
              egretRoll = 0;
            }

            runtime.egretRoot.position.set(egretX, egretY, egretZ);
            runtime.egretRoot.rotation.set(egretPitch, egretYaw, egretRoll);

            // ---------------------------------------------------------------
            // 3. SKELETAL ANIMATION CLIP CONTRACT (Sole Owner: AnimationMixer)
            // ---------------------------------------------------------------
            if (runtime.mixer && runtime.egretLoaded) {
              const desiredClip =
                local < 0.26
                  ? "Flight"
                  : local < 0.44
                    ? "Glide"
                    : local < 0.79
                      ? "Landing"
                      : "Idle";

              if (desiredClip !== runtime.currentClip && runtime.actions.has(desiredClip)) {
                const nextAction = runtime.actions.get(desiredClip)!;
                const prevAction = runtime.currentClip ? runtime.actions.get(runtime.currentClip) : undefined;
                const isReverse = local < runtime.prevLocal;
                const fadeSec = isReverse ? 0.25 : 0.36;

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
                  const landingT = clamp01((local - 0.44) / (0.79 - 0.44));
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
              window.__TCH_GATEHOUSE_TELEMETRY__.cameraZ = Number(baseCamZ.toFixed(2));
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
      <div
        ref={hostRef}
        className="h-full w-full"
        style={{ display: fallbackMode ? "none" : "block" }}
      />
      {fallbackMode && (
        <img
          src="/assets/gatehouse-arrival.webp"
          alt={
            isThai
              ? "ซุ้มประตูและป้อมทางเข้าโครงการเดอะ เครสตัน ฮิลล์ เขาใหญ่"
              : "The Creston Hill Khao Yai main entrance gatehouse"
          }
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
};
