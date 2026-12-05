import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import IMAGE_MANIFEST from "virtual:creston-image-manifest";
import SIZES from "@/data/assetSizes.json";
import { resolveOptimizedImage } from "@/utils/imageOptimizer";
import { getImageLoadingAttrs } from "@/lib/mediaLoading";

/**
 * Optimized estate image component:
 * - Serves Vite-generated responsive WebP variants via <picture><source type="image/webp" srcSet=... sizes=... /></picture>
 *   while preserving original format fallback for legacy browsers and remote CDN providers.
 * - Displays an instant pre-blurred WebP LQIP placeholder (data URI from virtual:creston-image-manifest)
 *   during loading and resolves smoothly to razor-sharp focus with zero layout shift (intrinsic width/height).
 * - Respects prefers-reduced-motion (disabling blur resolve transitions) and forwards refs cleanly.
 */
const Img = forwardRef(function Img(
  {
    src,
    alt = "",
    sizes = "100vw",
    priority = false,
    reveal: _reveal = true,
    className = "",
    style,
    onLoad,
    onError,
    ...rest
  },
  forwardedRef,
) {
  const reduce = useReducedMotion();
  const internalRef = useRef(null);
  const meta = SIZES[src];
  const pipelineEntry = typeof src === "string" ? IMAGE_MANIFEST[src] : undefined;
  const optimized = resolveOptimizedImage(src, meta, undefined, pipelineEntry);
  const loadingAttrs = getImageLoadingAttrs({ priority });

  const hasLqip = Boolean(optimized.lqip);
  const [loaded, setLoaded] = useState(() => !hasLqip || priority);
  const [clearBackdrop, setClearBackdrop] = useState(() => !hasLqip || priority);

  const assignRef = useCallback(
    (node) => {
      internalRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  // Reset LQIP state when src changes; skip blur immediately if already decoded in browser cache.
  useLayoutEffect(() => {
    const node = internalRef.current;
    const alreadyReady = !hasLqip || Boolean(node && node.complete && node.naturalWidth > 0);
    setLoaded(alreadyReady);
    setClearBackdrop(alreadyReady);
  }, [src, hasLqip]);

  // Clear LQIP CSS background after the quiet blur-resolve settles so transparent assets never bleed through.
  useEffect(() => {
    if (!loaded || clearBackdrop) return undefined;
    if (reduce) {
      setClearBackdrop(true);
      return undefined;
    }
    const timer = window.setTimeout(() => setClearBackdrop(true), 520);
    return () => window.clearTimeout(timer);
  }, [loaded, clearBackdrop, reduce]);

  const handleLoad = (e) => {
    setLoaded(true);
    if (typeof onLoad === "function") {
      onLoad(e);
    }
  };

  const handleError = (e) => {
    setLoaded(true);
    setClearBackdrop(true);
    if (typeof onError === "function") {
      onError(e);
    }
  };

  const isRemoteCdn = /^https?:\/\//i.test(optimized.src);
  const showLqipBackdrop = hasLqip && !clearBackdrop;
  const shouldSoftBlur = hasLqip && !loaded && !priority && !reduce;

  const mergedStyle = {
    ...style,
    ...(showLqipBackdrop
      ? {
          backgroundImage: `url("${optimized.lqip}")`,
          backgroundSize: "cover",
          backgroundPosition: style?.objectPosition || "center",
          backgroundRepeat: "no-repeat",
        }
      : null),
    ...(hasLqip && !priority && !reduce
      ? {
          filter: shouldSoftBlur ? `blur(6px)${style?.filter ? ` ${style.filter}` : ""}` : style?.filter,
          transition: [
            style?.transition,
            "filter 460ms cubic-bezier(0.16, 1, 0.3, 1)",
          ]
            .filter(Boolean)
            .join(", "),
        }
      : null),
  };

  const imgEl = (
    <img
      ref={assignRef}
      src={optimized.src}
      srcSet={isRemoteCdn ? optimized.srcSet : undefined}
      sizes={isRemoteCdn && optimized.srcSet ? sizes : undefined}
      width={optimized.w}
      height={optimized.h}
      alt={alt}
      loading={loadingAttrs.loading}
      decoding={loadingAttrs.decoding}
      fetchPriority={loadingAttrs.fetchPriority}
      draggable={false}
      onLoad={handleLoad}
      onError={handleError}
      style={Object.keys(mergedStyle).length > 0 ? mergedStyle : undefined}
      className={`estate-img-uhd ${className}`.trim()}
      data-motion-image="static"
      data-webp-optimized={optimized.webpSrcSet ? "true" : undefined}
      data-lqip={hasLqip ? "true" : undefined}
      data-img-loaded={loaded ? "true" : "false"}
      {...rest}
    />
  );

  if (optimized.webpSrcSet && !isRemoteCdn) {
    return (
      <picture className="contents">
        <source type="image/webp" srcSet={optimized.webpSrcSet} sizes={sizes} />
        {imgEl}
      </picture>
    );
  }

  return imgEl;
});

export default Img;
