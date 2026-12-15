import SIZES from "@/data/assetSizes.json";
import { resolveOptimizedImage } from "@/utils/imageOptimizer";
import { getImageLoadingAttrs } from "@/lib/mediaLoading";

/**
 * Site image: intrinsic width/height from the asset manifest (no layout shift),
 * automatic Cloudinary/imgix WebP optimization when configured or local master photography,
 * native lazy loading + async decoding, and priority-aware fetchPriority for LCP protection.
 * Renders directly as <img> without nested whileInView opacity-0 traps so images never stick blank.
 */
export default function Img({
  src,
  alt = "",
  sizes = "100vw",
  priority = false,
  reveal: _reveal = true,
  className = "",
  ...rest
}) {
  const meta = SIZES[src];
  const optimized = resolveOptimizedImage(src, meta);
  const loadingAttrs = getImageLoadingAttrs({ priority });
  // Always serve the full native master asset for local photography so 3x Retina / 4K / 8K displays never downgrade to 760px thumbnails.
  const isRemoteCdn = /^https?:\/\//i.test(optimized.src);

  return (
    <img
      src={optimized.src}
      srcSet={isRemoteCdn ? optimized.srcSet : undefined}
      sizes={isRemoteCdn && optimized.srcSet ? sizes : undefined}
      width={meta?.w}
      height={meta?.h}
      alt={alt}
      loading={loadingAttrs.loading}
      decoding={loadingAttrs.decoding}
      fetchPriority={loadingAttrs.fetchPriority}
      draggable={false}
      className={`estate-img-uhd ${className}`.trim()}
      data-motion-image="static"
      {...rest}
    />
  );
}
