import type { FC } from "react";

type EgretGuideProps = {
  /** Normalized scroll progress 0..1 across the 5-act journey */
  progress: number;
  /** Pointer offset -1..1 for gentle aerial banking */
  pointerX: number;
  pointerY: number;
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

/**
 * Sculptural White Egret (Great Egret / นกยางขาว) spatial guide.
 * Architectural porcelain-ivory aesthetic — graceful, non-cartoon,
 * choreographed across all 5 acts of "A Flight Through the Valley".
 */
export const EgretGuide: FC<EgretGuideProps> = ({
  progress,
  pointerX,
  pointerY,
  reducedMotion = false,
}) => {
  // Compute flight choreography across the 5 acts:
  // Act 01 (0.00 - 0.19): Poised top-down beneath headline, wings unfurl on scroll
  // Act 02 (0.19 - 0.36): Glides into the valley toward upper-center-right
  // Act 03 (0.36 - 0.72): Sweeps gracefully past Creston I -> IV
  // Act 04 (0.72 - 0.87): Exits upper-right out of frame for Materiality quiet focus
  // Act 05 (0.87 - 1.00): Returns in serene distance soaring toward the Khao Yai horizon

  const p1 = smoothstep(0.0, 0.19, progress);
  const p2 = smoothstep(0.19, 0.36, progress);
  const p3 = smoothstep(0.36, 0.72, progress);
  const p4Exit = smoothstep(0.68, 0.77, progress);
  const p5Enter = smoothstep(0.85, 0.94, progress);

  // Horizontal & Vertical flight path (viewport % offsets from center)
  let xVw = 0;
  let yVh = -2;
  let scale = 1.0;
  let rotateDeg = 0;
  let opacity = 1;

  if (progress < 0.19) {
    // Act 01: Awakening poised under headline -> lifting forward
    xVw = lerp(0, 4, p1);
    yVh = lerp(2, -10, p1);
    scale = lerp(0.92, 1.08, p1);
    rotateDeg = lerp(0, 12, p1);
  } else if (progress < 0.36) {
    // Act 02: Gliding across Khao Yai valley & lake
    xVw = lerp(4, -14, p2);
    yVh = lerp(-10, -24, p2);
    scale = lerp(1.08, 0.86, p2);
    rotateDeg = lerp(12, -16, p2);
  } else if (progress < 0.69) {
    // Act 03: Sweeping sequentially across Creston I -> IV
    const wave = Math.sin(p3 * Math.PI * 2);
    xVw = lerp(-14, 26, p3);
    yVh = -26 + wave * 6;
    scale = lerp(0.86, 0.78, p3);
    rotateDeg = lerp(-16, 18, p3) + wave * 5;
  } else if (progress < 0.85) {
    // Act 04: Glides gracefully out of top-right edge for Materiality close-up
    xVw = lerp(26, 58, p4Exit);
    yVh = lerp(-26, -54, p4Exit);
    scale = lerp(0.78, 0.56, p4Exit);
    rotateDeg = lerp(18, 28, p4Exit);
    opacity = 1 - p4Exit;
  } else {
    // Act 05: Distant serene flight toward the Khao Yai horizon
    xVw = lerp(-24, 0, p5Enter);
    yVh = lerp(-14, -27, p5Enter);
    scale = lerp(0.62, 0.44, p5Enter);
    rotateDeg = lerp(14, 0, p5Enter);
    opacity = p5Enter * 0.88;
  }

  // Wing unfurl & rhythmic slow glide beat driven by scroll
  const unfurl = smoothstep(0.0, 0.14, progress);
  const glideBeat = reducedMotion ? 0 : Math.sin(progress * Math.PI * 14);
  const leftWingAngle = lerp(-28, 0, unfurl) + glideBeat * 7;
  const rightWingAngle = lerp(28, 0, unfurl) - glideBeat * 7;
  const wingSpanScale = lerp(0.68, 1.0, unfurl);

  const bankX = reducedMotion ? 0 : pointerX * 14;
  const bankY = reducedMotion ? 0 : pointerY * 9;
  const bankTilt = reducedMotion ? 0 : pointerX * 6;

  return (
    <div
      aria-hidden="true"
      data-testid="egret-guide"
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        zIndex: 32,
        pointerEvents: "none",
        opacity,
        transform: `translate3d(calc(-50% + ${xVw.toFixed(2)}vw + ${bankX.toFixed(1)}px), calc(-50% + ${yVh.toFixed(2)}vh + ${bankY.toFixed(1)}px), 0) scale(${scale.toFixed(3)}) rotate(${(rotateDeg + bankTilt).toFixed(1)}deg)`,
        transition: "opacity 0.25s ease",
        willChange: "transform, opacity",
      }}
    >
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
          <linearGradient id="egretWingL" x1="128" y1="78" x2="12" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="68%" stopColor="#F5EFE6" />
            <stop offset="100%" stopColor="#E6DDD0" />
          </linearGradient>
          <linearGradient id="egretWingR" x1="132" y1="78" x2="248" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="68%" stopColor="#F5EFE6" />
            <stop offset="100%" stopColor="#E6DDD0" />
          </linearGradient>
          <linearGradient id="egretBody" x1="130" y1="22" x2="130" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F7F2EA" />
            <stop offset="100%" stopColor="#E2D8CA" />
          </linearGradient>
        </defs>

        {/* Left Sculptural Wing (Articulated) */}
        <g
          style={{
            transformOrigin: "126px 80px",
            transform: `rotate(${leftWingAngle.toFixed(1)}deg) scaleX(${wingSpanScale.toFixed(3)})`,
          }}
        >
          {/* Primary & secondary feathered sweep */}
          <path
            d="M126 78 C 102 64, 64 56, 16 68 C 28 77, 46 84, 62 88 C 44 92, 34 96, 26 102 C 56 104, 88 98, 124 92 Z"
            fill="url(#egretWingL)"
            stroke="#C4AD8A"
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          {/* Subtle architectural feather ribs */}
          <path
            d="M118 82 C 92 75, 62 72, 32 76 M116 86 C 92 84, 66 84, 42 90"
            stroke="#D8D0C5"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
        </g>

        {/* Right Sculptural Wing (Articulated) */}
        <g
          style={{
            transformOrigin: "134px 80px",
            transform: `rotate(${rightWingAngle.toFixed(1)}deg) scaleX(${wingSpanScale.toFixed(3)})`,
          }}
        >
          <path
            d="M134 78 C 158 64, 196 56, 244 68 C 232 77, 214 84, 198 88 C 216 92, 226 96, 234 102 C 204 104, 172 98, 136 92 Z"
            fill="url(#egretWingR)"
            stroke="#C4AD8A"
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          <path
            d="M142 82 C 168 75, 198 72, 228 76 M144 86 C 168 84, 194 84, 218 90"
            stroke="#D8D0C5"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
        </g>

        {/* Trailing Slender Egret Legs */}
        <path
          d="M127 112 L 125 154 M133 112 L 135 154"
          stroke="#6B5B4E"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Tail Plume */}
        <path
          d="M124 102 L 130 124 L 136 102 Z"
          fill="#EFE8DD"
          stroke="#C4AD8A"
          strokeWidth="0.6"
          strokeOpacity="0.55"
        />

        {/* Sleek Body & Graceful S-Neck (Top-Down Architectural Silhouette) */}
        <path
          d="M130 44 C 134 52, 138 68, 138 86 C 138 100, 134 110, 130 114 C 126 110, 122 100, 122 86 C 122 68, 126 52, 130 44 Z"
          fill="url(#egretBody)"
          stroke="#C4AD8A"
          strokeWidth="0.7"
          strokeOpacity="0.6"
        />

        {/* Refined Head & Slender Amber-Bronze Beak */}
        <ellipse cx="130" cy="41" rx="4.2" ry="6.2" fill="#FFFDF9" stroke="#C4AD8A" strokeWidth="0.6" />
        <path
          d="M128.4 36 L 130 18 L 131.6 36 Z"
          fill="#A98B63"
        />
      </svg>
    </div>
  );
};
