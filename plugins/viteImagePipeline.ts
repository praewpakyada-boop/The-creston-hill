import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { Plugin, ResolvedConfig } from 'vite';

export interface ImageManifestEntry {
  w: number;
  h: number;
  webpSrc: string;
  webpSrcSet: string;
  lqip: string;
}

export interface ImagePipelineOptions {
  /** Breakpoint widths (px) emitted into WebP srcset; never upscaled past intrinsic width. */
  widths?: number[];
  /** Upper cap for the largest emitted WebP width. */
  maxWidth?: number;
  /** WebP visual quality (1-100). */
  quality?: number;
  /** Blurred LQIP thumbnail width (px). */
  lqipWidth?: number;
  /** Blurred LQIP Gaussian sigma. */
  lqipBlur?: number;
  /** Blurred LQIP WebP quality (1-100). */
  lqipQuality?: number;
}

interface DiskCacheEntry {
  sig: string;
  w: number;
  h: number;
  lqip: string;
  widths: number[];
}

interface VariantTask {
  urlPath: string;
  sourcePath: string;
  width: number;
  cacheFile: string;
  distFile: string;
}

const VIRTUAL_MODULE_ID = 'virtual:creston-image-manifest';
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_MODULE_ID}`;
const OPT_PREFIX = '/_opt/';
const RASTER_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const EXCLUDED_ASSET_DIRS = new Set(['aistudio', '3d', 'brand', 'masterplan']);

function computeResponsiveWidths(naturalWidth: number, targetWidths: number[], maxWidth: number): number[] {
  const capped = Math.min(naturalWidth, maxWidth);
  const widths = targetWidths.filter((w) => w < capped);
  if (capped > 0 && !widths.includes(capped)) {
    widths.push(capped);
  }
  return Array.from(new Set(widths)).sort((a, b) => a - b);
}

function walkImages(dir: string, publicRoot: string, skipExcludedDirs: boolean, out: string[]): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (skipExcludedDirs && EXCLUDED_ASSET_DIRS.has(entry.name)) continue;
      walkImages(full, publicRoot, false, out);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!RASTER_EXTS.has(ext)) continue;
    // Skip legacy pre-downscaled 760px WebP thumbnails; the pipeline generates clean multi-breakpoint WebP variants.
    if (/-760\.webp$/i.test(entry.name)) continue;
    const rel = `/${path.relative(publicRoot, full).replace(/\\/g, '/')}`;
    out.push(rel);
  }
}

async function runPool<T>(items: T[], concurrency: number, worker: (item: T) => Promise<void>): Promise<void> {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      await worker(items[idx]);
    }
  });
  await Promise.all(runners);
}

function buildVariantPath(publicPath: string, width: number, hash: string): string {
  const withoutLeading = publicPath.replace(/^\/+/, '');
  const ext = path.extname(withoutLeading);
  const stem = withoutLeading.slice(0, withoutLeading.length - ext.length);
  return `${OPT_PREFIX}${stem}-${width}w-${hash}.webp`;
}

/**
 * Vite Image Optimization Pipeline for The Creston Hill:
 * - Generates responsive WebP variants (480w / 960w / 1600w / native up to 2400w) via Sharp
 * - Generates tiny pre-blurred WebP LQIP data URIs for instant aesthetic placeholders
 * - Exposes `virtual:creston-image-manifest` for zero-config consumption in `<Img />`
 * - Serves `/_opt/*.webp` on-demand with disk caching during `vite dev` and emits static
 *   immutable WebP assets into `dist/_opt/` during `vite build`.
 */
export function crestonImagePipeline(options: ImagePipelineOptions = {}): Plugin {
  const targetWidths = options.widths ?? [480, 960, 1600];
  const maxWidth = options.maxWidth ?? 2400;
  const quality = options.quality ?? 84;
  const lqipWidth = options.lqipWidth ?? 24;
  const lqipBlur = options.lqipBlur ?? 1.25;
  const lqipQuality = options.lqipQuality ?? 34;

  let rootDir = process.cwd();
  let publicDir = path.resolve(rootDir, 'public');
  let outDir = path.resolve(rootDir, 'dist');
  let cacheDir = path.resolve(rootDir, 'node_modules/.cache/creston-image-pipeline');

  let manifest: Record<string, ImageManifestEntry> = {};
  const variantMap = new Map<string, VariantTask>();
  let manifestReadyPromise: Promise<void> | null = null;

  async function ensureVariantBuffer(task: VariantTask): Promise<Buffer> {
    if (fs.existsSync(task.cacheFile)) {
      return fs.promises.readFile(task.cacheFile);
    }
    const buf = await sharp(task.sourcePath)
      .rotate()
      .resize({ width: task.width, withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer();

    await fs.promises.mkdir(path.dirname(task.cacheFile), { recursive: true });
    await fs.promises.writeFile(task.cacheFile, buf);
    return buf;
  }

  async function buildManifest(): Promise<void> {
    const manifestCacheFile = path.join(cacheDir, 'manifest-cache.json');
    let diskCache: Record<string, DiskCacheEntry> = {};
    try {
      if (fs.existsSync(manifestCacheFile)) {
        diskCache = JSON.parse(fs.readFileSync(manifestCacheFile, 'utf8')) as Record<string, DiskCacheEntry>;
      }
    } catch {
      diskCache = {};
    }

    const imagePaths: string[] = [];
    walkImages(path.join(publicDir, 'assets'), publicDir, true, imagePaths);
    walkImages(path.join(publicDir, 'media'), publicDir, false, imagePaths);
    imagePaths.sort();

    const nextManifest: Record<string, ImageManifestEntry> = {};
    const nextCache: Record<string, DiskCacheEntry> = {};
    variantMap.clear();
    let cacheDirty = false;

    await runPool(imagePaths, 8, async (publicPath) => {
      const sourcePath = path.join(publicDir, publicPath.replace(/^\/+/, ''));
      let stat: fs.Stats;
      try {
        stat = await fs.promises.stat(sourcePath);
      } catch {
        return;
      }

      const sig = crypto
        .createHash('sha1')
        .update(`${publicPath}:${stat.size}:${Math.trunc(stat.mtimeMs)}:${lqipWidth}:${lqipBlur}:${lqipQuality}`)
        .digest('hex')
        .slice(0, 8);

      let entry = diskCache[publicPath];
      if (!entry || entry.sig !== sig) {
        try {
          const base = sharp(sourcePath).rotate();
          const meta = await base.metadata();
          const w = meta.width ?? 0;
          const h = meta.height ?? 0;
          if (!w || !h || w < 160) {
            return;
          }

          const lqipBuf = await sharp(sourcePath)
            .rotate()
            .resize({ width: lqipWidth, withoutEnlargement: true })
            .blur(lqipBlur)
            .webp({ quality: lqipQuality, effort: 4 })
            .toBuffer();

          const widths = computeResponsiveWidths(w, targetWidths, maxWidth);
          entry = {
            sig,
            w,
            h,
            lqip: `data:image/webp;base64,${lqipBuf.toString('base64')}`,
            widths,
          };
          cacheDirty = true;
        } catch {
          return;
        }
      }

      nextCache[publicPath] = entry;

      const srcSetParts: string[] = [];
      let defaultWebpSrc = '';
      for (const width of entry.widths) {
        const urlPath = buildVariantPath(publicPath, width, entry.sig);
        const relOpt = urlPath.slice(OPT_PREFIX.length);
        const cacheFile = path.join(cacheDir, 'variants', relOpt);
        const distFile = path.join(outDir, '_opt', relOpt);
        variantMap.set(urlPath, {
          urlPath,
          sourcePath,
          width,
          cacheFile,
          distFile,
        });
        srcSetParts.push(`${urlPath} ${width}w`);
        if (width <= 1600) {
          defaultWebpSrc = urlPath;
        }
      }
      if (!defaultWebpSrc && entry.widths.length > 0) {
        defaultWebpSrc = buildVariantPath(publicPath, entry.widths[entry.widths.length - 1], entry.sig);
      }

      nextManifest[publicPath] = {
        w: entry.w,
        h: entry.h,
        webpSrc: defaultWebpSrc,
        webpSrcSet: srcSetParts.join(', '),
        lqip: entry.lqip,
      };
    });

    manifest = nextManifest;

    if (cacheDirty || !fs.existsSync(manifestCacheFile)) {
      await fs.promises.mkdir(cacheDir, { recursive: true });
      await fs.promises.writeFile(manifestCacheFile, JSON.stringify(nextCache), 'utf8');
    }
  }

  function ensureManifestReady(): Promise<void> {
    if (!manifestReadyPromise) {
      manifestReadyPromise = buildManifest();
    }
    return manifestReadyPromise;
  }

  return {
    name: 'creston-vite-image-pipeline',

    configResolved(config: ResolvedConfig) {
      rootDir = config.root;
      publicDir = config.publicDir || path.resolve(rootDir, 'public');
      outDir = path.resolve(rootDir, config.build.outDir || 'dist');
      cacheDir = path.resolve(rootDir, 'node_modules/.cache/creston-image-pipeline');
    },

    async buildStart() {
      manifestReadyPromise = buildManifest();
      await manifestReadyPromise;
    },

    resolveId(id: string) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_ID;
      }
      return null;
    },

    async load(id: string) {
      if (id === RESOLVED_VIRTUAL_ID) {
        await ensureManifestReady();
        const serialized = JSON.stringify(manifest);
        return `export const IMAGE_MANIFEST = ${serialized};\nexport default IMAGE_MANIFEST;\n`;
      }
      return null;
    },

    configureServer(server) {
      // Warm manifest asynchronously so dev boot stays instant
      void ensureManifestReady();

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url?.split('?')[0];
        if (!rawUrl || !rawUrl.startsWith(OPT_PREFIX)) {
          next();
          return;
        }

        try {
          await ensureManifestReady();
          const decodedUrl = decodeURIComponent(rawUrl);
          const task = variantMap.get(decodedUrl) ?? variantMap.get(rawUrl);
          if (!task) {
            next();
            return;
          }
          const buf = await ensureVariantBuffer(task);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'image/webp');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          res.end(buf);
        } catch (err) {
          next(err);
        }
      });
    },

    async closeBundle() {
      if (!fs.existsSync(outDir)) return;
      await ensureManifestReady();
      const tasks = Array.from(variantMap.values());
      await runPool(tasks, 6, async (task) => {
        const buf = await ensureVariantBuffer(task);
        await fs.promises.mkdir(path.dirname(task.distFile), { recursive: true });
        await fs.promises.writeFile(task.distFile, buf);
      });
    },
  };
}
