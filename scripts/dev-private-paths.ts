/**
 * Paths the local development server must never serve. Local CMS and media
 * session storage live under .data/, and the dev server listens on the LAN.
 */
/** Vite server.fs.deny list: Vite's defaults plus local storage and project metadata. */
export const LOCAL_PRIVATE_PATHS = [
  '.env',
  '.env.*',
  '*.{crt,pem}',
  '**/.git/**',
  '**/.data/**',
  '**/.vercel/**',
];

const PRIVATE_SEGMENT = /(^|[\\/])\.(data|env|git|vercel)([\\/.]|$)/i;

/** True when a request URL (raw or percent-encoded) reaches into a private path. */
export function isPrivateDevPath(url: string): boolean {
  let path = url.split(/[?#]/)[0] ?? '';
  // Decode repeatedly so double-encoded dots and slashes are caught too.
  for (let i = 0; i < 3; i += 1) {
    let next: string;
    try {
      next = decodeURIComponent(path);
    } catch {
      return true; // malformed encoding: refuse rather than guess
    }
    if (next === path) break;
    path = next;
  }
  return PRIVATE_SEGMENT.test(path);
}
