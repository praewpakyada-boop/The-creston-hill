import SIZES from "@/data/assetSizes.json";

/**
 * Site image: intrinsic width/height from the asset manifest (no layout shift),
 * a 760px variant for small screens where one exists, and lazy loading unless `priority`.
 */
export default function Img({ src, alt = "", sizes = "100vw", priority = false, className = "", ...rest }) {
  const meta = SIZES[src];
  const srcSet = meta?.s ? `${meta.s} 760w, ${src} ${meta.w}w` : undefined;
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={meta?.w}
      height={meta?.h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
      className={className}
      {...rest}
    />
  );
}
