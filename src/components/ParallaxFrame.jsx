/**
 * Architectural stillness frame (Design System V5):
 * No scroll-linked parallax or zoom-scroll; presents photography with calm, predictable stability.
 */
export default function ParallaxFrame({ children, className = "" }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="h-full w-full">{children}</div>
    </div>
  );
}
