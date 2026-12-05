/// <reference types="vite/client" />

declare module 'virtual:creston-image-manifest' {
  export interface OptimizedImageManifestEntry {
    w: number;
    h: number;
    webpSrc: string;
    webpSrcSet: string;
    lqip: string;
  }

  export const IMAGE_MANIFEST: Record<string, OptimizedImageManifestEntry>;
  export default IMAGE_MANIFEST;
}
