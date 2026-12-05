export type ImageCdnProvider = 'cloudinary' | 'imgix' | 'local';

export interface PipelineImageEntry {
  w?: number;
  h?: number;
  webpSrc?: string;
  webpSrcSet?: string;
  lqip?: string;
}

export interface OptimizedImageSource {
  src: string;
  srcSet?: string;
  webpSrc?: string;
  webpSrcSet?: string;
  lqip?: string;
  w?: number;
  h?: number;
}

const RESPONSIVE_WIDTHS = [480, 760, 1200, 1600];

function cleanBase(base: string): string {
  return base.replace(/\/+$/, '');
}

function cleanPath(src: string): string {
  return src.replace(/^\/+/, '');
}

export function buildCdnImageUrl(
  src: string,
  width: number,
  provider: ImageCdnProvider,
  cdnBase: string,
): string {
  if (!cdnBase || provider === 'local' || /^data:|^blob:/i.test(src)) {
    return src;
  }

  const base = cleanBase(cdnBase);
  const path = cleanPath(src);

  if (provider === 'cloudinary') {
    const isAbsolute = /^https?:\/\//i.test(src);
    if (isAbsolute) {
      return `${base}/image/fetch/f_auto,q_auto:good,w_${width},c_limit/${encodeURIComponent(src)}`;
    }
    return `${base}/image/upload/f_auto,q_auto:good,w_${width},c_limit/${path}`;
  }

  if (provider === 'imgix') {
    const target = /^https?:\/\//i.test(src) ? src : `${base}/${path}`;
    const sep = target.includes('?') ? '&' : '?';
    return `${target}${sep}auto=format,compress&q=82&w=${width}&fit=max`;
  }

  return src;
}

export function resolveOptimizedImage(
  src: string,
  meta?: { w?: number; h?: number; s?: string },
  envOverride?: { provider?: string; base?: string },
  pipelineEntry?: PipelineImageEntry | null,
): OptimizedImageSource {
  const rawProvider = (envOverride?.provider ?? import.meta.env?.VITE_IMAGE_CDN_PROVIDER ?? '').trim().toLowerCase();
  const cdnBase = (envOverride?.base ?? import.meta.env?.VITE_IMAGE_CDN_BASE ?? '').trim();

  const provider: ImageCdnProvider =
    cdnBase && (rawProvider === 'cloudinary' || rawProvider === 'imgix') ? rawProvider : 'local';

  const resolvedW = pipelineEntry?.w ?? meta?.w;
  const resolvedH = pipelineEntry?.h ?? meta?.h;

  if (provider !== 'local') {
    const maxW = resolvedW ?? 1600;
    const widths = RESPONSIVE_WIDTHS.filter((w) => w < maxW);
    if (!widths.includes(maxW)) widths.push(maxW);

    return {
      src: buildCdnImageUrl(src, Math.min(1200, maxW), provider, cdnBase),
      srcSet: widths.map((w) => `${buildCdnImageUrl(src, w, provider, cdnBase)} ${w}w`).join(', '),
      lqip: pipelineEntry?.lqip,
      w: resolvedW,
      h: resolvedH,
    };
  }

  if (pipelineEntry?.webpSrcSet) {
    return {
      src,
      webpSrc: pipelineEntry.webpSrc || src,
      webpSrcSet: pipelineEntry.webpSrcSet,
      srcSet: pipelineEntry.webpSrcSet,
      lqip: pipelineEntry.lqip,
      w: resolvedW,
      h: resolvedH,
    };
  }

  const srcSet = meta?.s && meta?.w ? `${meta.s} 760w, ${src} ${meta.w}w` : undefined;
  return {
    src,
    srcSet,
    lqip: pipelineEntry?.lqip,
    w: resolvedW,
    h: resolvedH,
  };
}
