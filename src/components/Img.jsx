import { motion, useReducedMotion } from "framer-motion";
import SIZES from "@/data/assetSizes.json";
import { resolveOptimizedImage } from "@/utils/imageOptimizer";
import { getImageLoadingAttrs } from "@/lib/mediaLoading";
import { getLazyImageFadeConfig } from "@/lib/editorialMotion";

/**
 * Site image: intrinsic width/height from the asset manifest (no layout shift),
 * automatic Cloudinary/imgix WebP optimization when configured or local responsive WebP fallback,
 * native lazy loading + async decoding, priority-aware fetchPriority for LCP protection,
 * and subtle Framer Motion opacity fade-in on scroll for non-priority imagery.
 */
export default function Img({
  src,
  alt = "",
  sizes = "100vw",
  priority = false,
  reveal = true,
  className = "",
  ...rest
}) {
  const reduce = useReducedMotion();
  const meta = SIZES[src];
  const optimized = resolveOptimizedImage(src, meta);
  const loadingAttrs = getImageLoadingAttrs({ priority });
  const fade = getLazyImageFadeConfig({ priority, reveal, reducedMotion: Boolean(reduce) });
  // Always serve the full native master asset for local photography so 3x Retina / 4K / 8K displays never downgrade to 760px thumbnails.
  const isRemoteCdn = /^https?:\/\//i.test(optimized.src);

  const sharedProps = {
    src: optimized.src,
    srcSet: isRemoteCdn ? optimized.srcSet : undefined,
    sizes: isRemoteCdn && optimized.srcSet ? sizes : undefined,
    width: meta?.w,
    height: meta?.h,
    alt,
    loading: loadingAttrs.loading,
    decoding: loadingAttrs.decoding,
    fetchPriority: loadingAttrs.fetchPriority,
    draggable: false,
    className: `estate-img-uhd ${className}`.trim(),
    "data-motion-image": fade.animate ? "scroll-fade" : "static",
    ...rest,
  };

  if (!fade.animate) {
    return <img {...sharedProps} />;
  }

  return (
    <motion.img
      {...sharedProps}
      initial={fade.initial}
      whileInView={fade.whileInView}
      viewport={fade.viewport}
      transition={fade.transition}
    />
  );
}
