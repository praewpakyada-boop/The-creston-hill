import { useEffect, useRef } from "react";

interface TopographicContourCanvasProps {
  className?: string;
}

/**
 * Interactive bas-relief HTML5 Canvas topographic contour drawing
 * rendered strictly in 0.75–1pt Limestone (#D8D0C5) and Champagne Stone (#C4AD8A),
 * reacting subtly to pointer velocity with static fallback under prefers-reduced-motion.
 */
export default function TopographicContourCanvas({
  className = "",
}: TopographicContourCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const captureMode = new URLSearchParams(window.location.search).get("capture") === "1";
    const reduced =
      captureMode || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let pointerX = 0.5;
    let pointerY = 0.5;
    let smoothX = 0.5;
    let smoothY = 0.5;
    let velocity = 0;
    let phase = 0;

    const drawContours = () => {
      ctx.clearRect(0, 0, width, height);
      const bands = 11;
      const influenceX = (smoothX - 0.5) * 28;
      const influenceY = (smoothY - 0.5) * 18;

      for (let i = 0; i < bands; i += 1) {
        const ratio = i / (bands - 1);
        const baseY = height * (0.14 + ratio * 0.74);
        const isChampagne = i % 3 === 1;

        ctx.beginPath();
        ctx.strokeStyle = isChampagne
          ? "rgba(196, 173, 138, 0.52)"
          : "rgba(216, 208, 197, 0.72)";
        ctx.lineWidth = isChampagne ? 0.95 : 0.75;

        const steps = 48;
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const x = u * width;
          const distToPointer = Math.hypot(u - smoothX, ratio - smoothY);
          const localLift =
            Math.exp(-distToPointer * distToPointer * 7.5) *
            (10 + velocity * 14);
          const ridgeA = Math.sin(u * Math.PI * 2.2 + i * 0.48 + phase * 0.4) * (16 + ratio * 12);
          const ridgeB = Math.cos(u * Math.PI * 4.1 - i * 0.35 + phase * 0.25) * 6.5;
          const y = baseY + ridgeA + ridgeB + influenceY * (0.3 + ratio * 0.5) - localLift;

          if (s === 0) {
            ctx.moveTo(x + influenceX * 0.12, y);
          } else {
            ctx.lineTo(x + influenceX * 0.12, y);
          }
        }
        ctx.stroke();
      }
    };

    if (reduced) {
      drawContours();
      window.addEventListener("resize", () => {
        resize();
        drawContours();
      });
      return undefined;
    }

    let lastClientX = 0;
    let lastClientY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const dist = Math.hypot(e.clientX - lastClientX, e.clientY - lastClientY);
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (nx >= -0.2 && nx <= 1.2 && ny >= -0.2 && ny <= 1.2) {
        pointerX = Math.max(0, Math.min(1, nx));
        pointerY = Math.max(0, Math.min(1, ny));
        velocity = Math.min(1, velocity + dist * 0.004);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let inView = true;
    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0 },
          )
        : null;
    io?.observe(canvas);

    let rafId = 0;
    const tick = () => {
      if (inView && !document.hidden) {
        smoothX += (pointerX - smoothX) * 0.06;
        smoothY += (pointerY - smoothY) * 0.06;
        velocity *= 0.92;
        phase += 0.0055;
        drawContours();
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      io?.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="topographic-contour-canvas"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
