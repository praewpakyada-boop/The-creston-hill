import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Box, Compass, Globe, Loader2, UploadCloud } from "lucide-react";

function disposeTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === "function") {
      obj.geometry.dispose();
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const mat of mats) {
      if (!mat) continue;
      for (const k of Object.keys(mat)) {
        const v = mat[k];
        if (v && v.isTexture && typeof v.dispose === "function") v.dispose();
      }
      if (typeof mat.dispose === "function") mat.dispose();
    }
  });
}

/**
 * Reference-First Real Architectural Asset Viewer (NO low-poly placeholders):
 * - mode="glb": Loads real .glb/.gltf models (SketchUp, Revit, 3ds Max, Blender) with PBR RoomEnvironment IBL
 * - mode="pano360": Loads real 2:1 equirectangular 360° site/interior panoramas (Corona, Lumion, drone 360°)
 */
const RealAsset3DViewer = forwardRef(function RealAsset3DViewer(
  {
    mode = "glb",
    assetUrl = "",
    assetName = "",
    exposure = 1.05,
    onRequestUpload,
  },
  ref,
) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !assetUrl) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch {
      setLoadError("WebGL could not be initialized on this browser.");
      return undefined;
    }

    const w = container.clientWidth || 960;
    const h = container.clientHeight || 540;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mode === "glb" ? "#1C1815" : "#12100F");

    const camera = new THREE.PerspectiveCamera(mode === "pano360" ? 68 : 42, w / h, 0.05, 500);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;

    let pmrem = null;
    let envRT = null;
    let activeObject = null;
    let cancelled = false;

    setLoading(true);
    setLoadError("");

    if (mode === "glb") {
      pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();

      const keyLight = new THREE.DirectionalLight("#FFF7EC", 2.0);
      keyLight.position.set(14, 24, 16);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      scene.add(keyLight);

      const fillLight = new THREE.HemisphereLight("#F7F2EA", "#4A3B34", 0.55);
      scene.add(fillLight);

      const grid = new THREE.GridHelper(28, 28, "#C4AD8A", "#38302A");
      grid.position.y = -0.01;
      grid.material.opacity = 0.3;
      grid.material.transparent = true;
      scene.add(grid);

      controls.maxPolarAngle = Math.PI * 0.495;
      controls.minDistance = 1;
      controls.maxDistance = 120;

      const loader = new GLTFLoader();
      loader.load(
        assetUrl,
        (gltf) => {
          if (cancelled) {
            disposeTree(gltf.scene);
            return;
          }
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z, 0.01);
          const targetScale = 12 / maxDim;
          model.scale.setScalar(targetScale);
          model.position.set(
            -center.x * targetScale,
            -box.min.y * targetScale,
            -center.z * targetScale,
          );
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });
          activeObject = model;
          scene.add(model);

          camera.position.set(11, 6.5, 13);
          controls.target.set(0, Math.min(3.5, (size.y * targetScale) * 0.42), 0);
          controls.update();
          setLoading(false);
        },
        undefined,
        () => {
          if (!cancelled) {
            setLoadError("Could not parse this 3D file. Please upload a valid .glb or self-contained .gltf file.");
            setLoading(false);
          }
        },
      );
    } else {
      // Real 360° Equirectangular Panorama Sphere
      camera.position.set(0, 0, 0.1);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.rotateSpeed = -0.45;
      controls.target.set(0, 0, 0);
      controls.update();

      const onWheel = (ev) => {
        ev.preventDefault();
        camera.fov = THREE.MathUtils.clamp(camera.fov + ev.deltaY * 0.04, 32, 86);
        camera.updateProjectionMatrix();
      };
      renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

      const texLoader = new THREE.TextureLoader();
      texLoader.setCrossOrigin("anonymous");
      texLoader.load(
        assetUrl,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.mapping = THREE.EquirectangularReflectionMapping;
          const sphereGeo = new THREE.SphereGeometry(50, 64, 48);
          sphereGeo.scale(-1, 1, 1);
          const sphereMat = new THREE.MeshBasicMaterial({ map: tex });
          const sphere = new THREE.Mesh(sphereGeo, sphereMat);
          activeObject = sphere;
          scene.add(sphere);
          setLoading(false);
        },
        undefined,
        () => {
          if (!cancelled) {
            setLoadError("Could not load this 360° panorama image.");
            setLoading(false);
          }
        },
      );

      engineRef.current = { renderer, scene, camera, controls, onWheel };
    }

    if (!engineRef.current || mode === "glb") {
      engineRef.current = { renderer, scene, camera, controls };
    }

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const cw = Math.max(1, container.clientWidth);
      const ch = Math.max(1, container.clientHeight);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    ro.observe(container);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (engineRef.current?.onWheel) {
        renderer.domElement.removeEventListener("wheel", engineRef.current.onWheel);
      }
      controls.dispose();
      if (activeObject) disposeTree(activeObject);
      if (envRT) envRT.dispose();
      if (pmrem) pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, [mode, assetUrl]);

  useEffect(() => {
    if (engineRef.current?.renderer) {
      engineRef.current.renderer.toneMappingExposure = exposure;
    }
  }, [exposure]);

  useImperativeHandle(ref, () => ({
    async captureStill(width = 3840, height = 2160) {
      const eng = engineRef.current;
      const container = containerRef.current;
      if (!eng || !container) throw new Error("Load a real .glb model or 360° panorama first.");

      const prevW = container.clientWidth || 960;
      const prevH = container.clientHeight || 540;
      const prevDpr = eng.renderer.getPixelRatio();

      eng.renderer.setPixelRatio(1);
      eng.renderer.setSize(width, height, false);
      eng.camera.aspect = width / height;
      eng.camera.updateProjectionMatrix();
      eng.renderer.render(eng.scene, eng.camera);

      const blob = await new Promise((resolve) =>
        eng.renderer.domElement.toBlob((b) => resolve(b), "image/png", 1),
      );

      eng.renderer.setPixelRatio(prevDpr);
      eng.renderer.setSize(prevW, prevH, false);
      eng.camera.aspect = prevW / prevH;
      eng.camera.updateProjectionMatrix();
      eng.renderer.render(eng.scene, eng.camera);

      if (!blob) throw new Error("Failed to encode 4K PNG frame.");
      return new File([blob], `creston-real-${mode}-4k-${Date.now()}.png`, { type: "image/png" });
    },
  }));

  if (!assetUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#181513] p-8 text-center text-[#F7F2EA]">
        <div className="max-w-md border border-[#C4AD8A]/35 bg-[#221D1A] p-6">
          {mode === "glb" ? (
            <Box className="mx-auto h-9 w-9 text-[#C4AD8A]" />
          ) : (
            <Globe className="mx-auto h-9 w-9 text-[#C4AD8A]" />
          )}
          <h3 className="mt-3 font-display text-[24px] font-normal text-white">
            {mode === "glb"
              ? "Import Verified Architectural 3D Model (.GLB)"
              : "Import Real 360° Interior / Site Panorama"}
          </h3>
          <p className="mt-2 font-editorial-sans text-[12px] leading-relaxed text-[#D8D0C5]">
            {mode === "glb"
              ? "Export Creston I–IV from SketchUp, Revit, 3ds Max, or Blender as .glb / .gltf to inspect with PBR RoomEnvironment lighting and export crisp 4K frames — zero synthetic placeholders."
              : "Drop a real 2:1 equirectangular 360° panorama photograph (e.g., Creston IV interior or Khao Yai drone 360°) to inspect interactively and frame 4K editorial stills."}
          </p>
          <button
            type="button"
            onClick={onRequestUpload}
            className="mt-4 inline-flex items-center gap-2 bg-[#C4AD8A] px-4 py-2 font-editorial-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#161518] hover:bg-[#D5C2A3]"
          >
            <UploadCloud className="h-4 w-4" />
            <span>{mode === "glb" ? "Choose .GLB / .GLTF File" : "Choose 360° Panorama Image"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#161311]" data-testid={`real-viewer-${mode}`}>
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded bg-[#161518]/85 px-3 py-1.5 text-[#F7F2EA] backdrop-blur">
        <Compass className="h-3.5 w-3.5 text-[#C4AD8A]" />
        <div>
          <p className="font-editorial-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4AD8A]">
            {mode === "glb" ? "Verified PBR Model (.GLB)" : "Real 360° Panorama Tour"} · {assetName}
          </p>
          <p className="text-[10px] text-[#A49386]">
            {mode === "glb"
              ? "Drag to orbit · Scroll to zoom · Right-drag to pan"
              : "Drag to look 360° around · Scroll to adjust lens FOV"}
          </p>
        </div>
      </div>

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#161311]/80 text-[#F7F2EA]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#C4AD8A]" />
          <span className="font-editorial-sans text-[12px] uppercase tracking-[0.14em]">
            Loading real asset...
          </span>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-x-4 bottom-4 border border-red-400/50 bg-[#2A1412]/95 p-3 text-center text-[12px] text-red-100">
          {loadError}
        </div>
      )}
    </div>
  );
});

export default RealAsset3DViewer;
