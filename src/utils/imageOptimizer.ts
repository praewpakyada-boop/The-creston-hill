export type ImageCdnProvider = 'cloudinary' | 'imgix' | 'local';

export interface OptimizedImageSource {
  src: string;
  srcSet?: string;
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
): OptimizedImageSource {
  if (src.startsWith('/api/editor?') && new URLSearchParams(src.split('?')[1]).get('action') === 'studio-media') {
    return { src };
  }

  const rawProvider = (envOverride?.provider ?? import.meta.env?.VITE_IMAGE_CDN_PROVIDER ?? '').trim().toLowerCase();
  const cdnBase = (envOverride?.base ?? import.meta.env?.VITE_IMAGE_CDN_BASE ?? '').trim();

  const provider: ImageCdnProvider =
    cdnBase && (rawProvider === 'cloudinary' || rawProvider === 'imgix') ? rawProvider : 'local';

  if (provider !== 'local') {
    const maxW = meta?.w ?? 1600;
    const widths = RESPONSIVE_WIDTHS.filter((w) => w < maxW);
    if (!widths.includes(maxW)) widths.push(maxW);

    return {
      src: buildCdnImageUrl(src, Math.min(1200, maxW), provider, cdnBase),
      srcSet: widths.map((w) => `${buildCdnImageUrl(src, w, provider, cdnBase)} ${w}w`).join(', '),
    };
  }

  const srcSet = meta?.s && meta?.w ? `${meta.s} 760w, ${src} ${meta.w}w` : undefined;
  return { src, srcSet };
}
