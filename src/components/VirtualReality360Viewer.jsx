import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Maximize2, Minimize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

const SCENES = [
  {
    id: "lakeside",
    src: "/assets/legacy-lakeside-pano.jpg",
    labelEn: "Lakeside Sanctuary",
    labelTh: "ริมทะเลสาบ",
  },
  {
    id: "valley",
    src: "/assets/estate-valley-sunset.jpg",
    labelEn: "Valley Horizon",
    labelTh: "แนวหุบเขายามเย็น",
  },
  {
    id: "lagoon",
    src: "/assets/estate-lake.webp",
    labelEn: "Estate Lagoon",
    labelTh: "ทะเลสาบกลางหุบเขา",
  },
];

const MIN_ZOOM = 1.05;
const MAX_ZOOM = 2.15;

export default function VirtualReality360Viewer({ isThai = false, className = "" }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const animRef = useRef(null);

  const [activeSceneId, setActiveSceneId] = useState(SCENES[0].id);
  const [autoRotate, setAutoRotate] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [headingDeg, setHeadingDeg] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Mutable camera state for 60fps Canvas rendering without React re-renders
  const stateRef = useRef({
    yaw: 0.12, // normalized [0, 1) across 360°
    pitch: 0, // [-1, 1]
    zoom: 1.22,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    autoRotate: true,
    lastHeadingReported: 0,
  });

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  const activeScene = SCENES.find((s) => s.id === activeSceneId) || SCENES[0];

  // Load selected scene image
  useEffect(() => {
    let cancelled = false;
    setIsLoaded(false);
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (cancelled) return;
      imgRef.current = image;
      setIsLoaded(true);
    };
    image.src = activeScene.src;
    return () => {
      cancelled = true;
    };
  }, [activeScene.src]);

  // Listen for fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Main 60fps seamless 360° cylindrical render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let prevTime = performance.now();

    const draw = (now) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const s = stateRef.current;
      if (!s.dragging) {
        if (s.autoRotate) {
          s.yaw = (s.yaw + dt * 0.018) % 1;
        }
        s.yaw = (s.yaw + s.velYaw * dt + 1) % 1;
        s.pitch = Math.max(-1, Math.min(1, s.pitch + s.velPitch * dt));
        s.velYaw *= Math.pow(0.08, dt);
        s.velPitch *= Math.pow(0.08, dt);
        if (Math.abs(s.velYaw) < 0.0001) s.velYaw = 0;
        if (Math.abs(s.velPitch) < 0.0001) s.velPitch = 0;
      }

      const deg = Math.round(((s.yaw % 1) + 1) % 1 * 360) % 360;
      if (Math.abs(deg - s.lastHeadingReported) >= 2) {
        s.lastHeadingReported = deg;
        setHeadingDeg(deg);
      }

      const cw = canvas.width;
      const ch = canvas.height;
      const img = imgRef.current;

      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        // Compute scaled image height to cover canvas with zoom & vertical pitch room
        const drawH = ch * s.zoom;
        const scale = drawH / img.naturalHeight;
        const singleW = img.naturalWidth * scale;
        // Mirrored pair width = seamless 360° loop with zero hard seam
        const loopW = singleW * 2;

        const maxPitchOffset = Math.max(0, (drawH - ch) / 2);
        const offsetY = (ch - drawH) / 2 - s.pitch * maxPitchOffset;

        // Normalized horizontal pixel offset across the 360° mirrored loop
        const offsetX = (((s.yaw % 1) + 1) % 1) * loopW;

        ctx.fillStyle = "#2A2420";
        ctx.fillRect(0, 0, cw, ch);

        // Draw enough tiles to cover the entire canvas width
        let startTile = Math.floor(offsetX / singleW) - 1;
        let xCursor = startTile * singleW - offsetX;

        while (xCursor < cw + singleW) {
          const mirrored = ((startTile % 2) + 2) % 2 === 1;
          ctx.save();
          if (mirrored) {
            ctx.translate(xCursor + singleW, offsetY);
            ctx.scale(-1, 1);
            ctx.drawImage(img, 0, 0, singleW + 1, drawH);
          } else {
            ctx.drawImage(img, xCursor, offsetY, singleW + 1, drawH);
          }
          ctx.restore();
          xCursor += singleW;
          startTile += 1;
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const onPointerDown = useCallback((e) => {
    if (e.target.closest("button")) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const s = stateRef.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.velYaw = 0;
    s.velPitch = 0;
    setHasInteracted(true);
  }, []);

  const onPointerMove = useCallback((e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;

    const yawDelta = -dx / (window.innerWidth * 1.15);
    const pitchDelta = -dy / 260;

    s.yaw = (s.yaw + yawDelta + 1) % 1;
    s.pitch = Math.max(-1, Math.min(1, s.pitch + pitchDelta));
    s.velYaw = yawDelta * 18;
    s.velPitch = pitchDelta * 14;
  }, []);

  const onPointerUp = useCallback((e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  const onWheel = useCallback((e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const s = stateRef.current;
    s.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, s.zoom - e.deltaY * 0.002));
  }, []);

  const onKeyDown = useCallback((e) => {
    const s = stateRef.current;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      s.velYaw = -0.18;
      setHasInteracted(true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      s.velYaw = 0.18;
      setHasInteracted(true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      s.pitch = Math.max(-1, s.pitch - 0.2);
      setHasInteracted(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      s.pitch = Math.min(1, s.pitch + 0.2);
      setHasInteracted(true);
    }
  }, []);

  const adjustZoom = (delta) => {
    const s = stateRef.current;
    s.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, s.zoom + delta));
    setHasInteracted(true);
  };

  const resetView = () => {
    const s = stateRef.current;
    s.yaw = 0.12;
    s.pitch = 0;
    s.zoom = 1.22;
    s.velYaw = 0;
    s.velPitch = 0;
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const glassPill =
    "border border-[#F5F0E3]/35 bg-[#1C1612]/45 text-[#F5F0E3] backdrop-blur-md transition-colors duration-200 hover:bg-[#1C1612]/70";

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={isThai ? "มุมมองเสมือนจริง 360 องศา เดอะ เครสตัน ฮิลล์" : "360-degree virtual view of The Creston Hill"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
      className={`group relative select-none overflow-hidden bg-[#2A2420] cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5F0E3] ${className}`}
      style={{ touchAction: "pan-y" }}
      data-testid="legacy-vr-360"
    >
      {/* Fallback image while canvas loads */}
      {!isLoaded && (
        <img
          src={activeScene.src}
          alt={isThai ? activeScene.labelTh : activeScene.labelEn}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* Subtle top & bottom vignette for HUD legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(28,22,18,0.38) 0%, rgba(28,22,18,0) 22%, rgba(28,22,18,0) 74%, rgba(28,22,18,0.48) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Top-Left 360° Virtual Reality Badge + Live Compass Heading */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2.5 sm:left-5 sm:top-5">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 font-editorial-sans text-[10.5px] font-medium ${glassPill} ${
            isThai ? "tracking-normal" : "uppercase tracking-[0.2em]"
          }`}
        >
          <Compass
            className="h-3.5 w-3.5 text-[#C4AD8A]"
            strokeWidth={1.6}
            style={{ transform: `rotate(${headingDeg}deg)` }}
            aria-hidden="true"
          />
          <span>{isThai ? "มุมมองเสมือนจริง 360°" : "360° VIRTUAL REALITY"}</span>
          <span className="border-l border-[#F5F0E3]/30 pl-2 tabular-nums text-[#F5F0E3]/80">
            {String(headingDeg).padStart(3, "0")}°
          </span>
        </div>
      </div>

      {/* Subtle Drag Instruction Pill (fades after first interaction) */}
      {!hasInteracted && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-center">
          <div
            className={`px-4 py-2 font-editorial-sans text-[11px] font-medium ${glassPill} ${
              isThai ? "tracking-normal" : "uppercase tracking-[0.2em]"
            }`}
          >
            {isThai ? "ลากเพื่อหมุนดูรอบทิศทาง 360°" : "Drag to explore 360°"}
          </div>
        </div>
      )}

      {/* Bottom HUD: Scene Switcher (Left) + VR Controls (Right) */}
      <div className="absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
        {/* Scene Selector */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={isThai ? "เลือกมุมมอง" : "Select viewpoint"}>
          {SCENES.map((scene) => {
            const active = scene.id === activeSceneId;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setActiveSceneId(scene.id);
                  setHasInteracted(true);
                }}
                aria-pressed={active}
                className={`px-3 py-1.5 font-editorial-sans text-[10.5px] font-medium backdrop-blur-md transition-colors duration-200 ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.14em]"
                } ${
                  active
                    ? "border border-[#F5F0E3] bg-[#F5F0E3] text-[#3B2A22]"
                    : "border border-[#F5F0E3]/35 bg-[#1C1612]/45 text-[#F5F0E3]/90 hover:bg-[#1C1612]/70"
                }`}
              >
                {isThai ? scene.labelTh : scene.labelEn}
              </button>
            );
          })}
        </div>

        {/* Camera Controls */}
        <div className="flex items-center border border-[#F5F0E3]/35 bg-[#1C1612]/45 text-[#F5F0E3] backdrop-blur-md">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-label={autoRotate ? (isThai ? "หยุดหมุนอัตโนมัติ" : "Pause orbit") : isThai ? "หมุนอัตโนมัติ" : "Auto-orbit"}
            title={autoRotate ? (isThai ? "หยุดหมุน" : "Pause") : isThai ? "หมุนอัตโนมัติ" : "Auto-orbit"}
            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-[#1C1612]/75"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" strokeWidth={1.6} /> : <Play className="h-3.5 w-3.5" strokeWidth={1.6} />}
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(0.2)}
            aria-label={isThai ? "ซูมเข้า" : "Zoom in"}
            className="flex h-9 w-9 items-center justify-center border-l border-[#F5F0E3]/25 transition-colors hover:bg-[#1C1612]/75"
          >
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => adjustZoom(-0.2)}
            aria-label={isThai ? "ซูมออก" : "Zoom out"}
            className="flex h-9 w-9 items-center justify-center border-l border-[#F5F0E3]/25 transition-colors hover:bg-[#1C1612]/75"
          >
            <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label={isThai ? "รีเซ็ตมุมมอง" : "Reset view"}
            className="flex h-9 w-9 items-center justify-center border-l border-[#F5F0E3]/25 transition-colors hover:bg-[#1C1612]/75"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? (isThai ? "ออกจากเต็มหน้าจอ" : "Exit fullscreen") : isThai ? "เต็มหน้าจอ" : "Fullscreen"}
            className="flex h-9 w-9 items-center justify-center border-l border-[#F5F0E3]/25 transition-colors hover:bg-[#1C1612]/75"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
