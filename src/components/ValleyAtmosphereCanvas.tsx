import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ValleyAtmosphereCanvasProps {
  paused?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.14;

    // Subtle drifting highland morning mist across upper-mid horizon
    float mistBand = smoothstep(0.22, 0.56, uv.y) * (1.0 - smoothstep(0.62, 0.92, uv.y));
    float mistA = noise(vec2(uv.x * 2.8 + t * 0.45 + uPointer.x * 0.08, uv.y * 3.4 - t * 0.12));
    float mistB = noise(vec2(uv.x * 5.2 - t * 0.3, uv.y * 4.8 + t * 0.08));
    float mist = (mistA * 0.65 + mistB * 0.35) * mistBand;

    // Gentle daylight water-reflection shimmer across lower lake plane
    float waterBand = 1.0 - smoothstep(0.0, 0.42, uv.y);
    float ripple = sin((uv.y * 48.0 - t * 5.2) + noise(uv * 9.0 + t) * 2.2) * 0.5 + 0.5;
    float shimmer = pow(ripple, 5.0) * waterBand * 0.22;

    // Frozen CI Pearl Ivory (#F7F2EA) & Champagne Stone (#C4AD8A) luminous tint only
    vec3 pearlIvory = vec3(0.969, 0.949, 0.918);
    vec3 champagne = vec3(0.769, 0.678, 0.541);
    vec3 color = mix(pearlIvory, champagne, clamp(shimmer * 1.4, 0.0, 0.35));
    float alpha = clamp(mist * 0.075 + shimmer * 0.09, 0.0, 0.13);

    gl_FragColor = vec4(color, alpha);
  }
`;

export default function ValleyAtmosphereCanvas({
  paused = false,
  className = "",
}: ValleyAtmosphereCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const container = hostRef.current;
    if (!container || typeof window === "undefined") return undefined;

    const captureMode = new URLSearchParams(window.location.search).get("capture") === "1";
    if (
      captureMode ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
        depth: false,
        stencil: false,
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
    };
    resize();

    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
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
    io?.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (inView && !pausedRef.current && !document.hidden) {
        uniforms.uTime.value += dt;
        uniforms.uPointer.value.x += (targetX - uniforms.uPointer.value.x) * 0.04;
        uniforms.uPointer.value.y += (targetY - uniforms.uPointer.value.y) * 0.04;
        renderer.render(scene, camera);
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      io?.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[2] ${className}`}
    />
  );
}
