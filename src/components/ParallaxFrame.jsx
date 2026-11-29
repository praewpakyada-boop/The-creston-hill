/**
 * Dedicated R07 Parallax Frame & Motion Layer.
 * Uses separate DOM layers ([data-parallax-frame] > [data-parallax-layer]) driven by
 * useImmersiveMotion.ts via CSS custom property --parallax-offset (clamped to ±4% and available bleed).
 * Zero permanent will-change, zero transform collision with media hover, static under reduced motion.
 */
export default function ParallaxFrame({
  children,
  className = "",
}) {
  return (
    <div
      className={`ch-immersive-media relative overflow-hidden ${className}`}
      data-parallax-frame="true"
    >
      <div data-parallax-layer="true">
        {children}
      </div>
    </div>
  );
}
