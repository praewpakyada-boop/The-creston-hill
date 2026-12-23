import 'dotenv/config';
import express from 'express';
import os from 'node:os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import enquiryHandler from './api/enquiries';
import flagsHandler from './api/flags';
import flagsDiscoveryHandler from './api/flags-discovery';
import {
  isSiteGateUnlocked,
  siteGateLockHandler,
  siteGateStatusHandler,
  siteGateUnlockHandler,
} from './api/_site-gate/handlers';
import {
  buildEstateContextPrompt,
  extractGroundingSources,
  normalizeSearchQuery,
  searchEstateDocuments,
  type SearchCategory,
  type SearchLang,
} from './src/lib/estateSearch';

import mediaApiHandler from './api/media';
import { createConcurrencyGuard } from './api/_lib/rateLimit';
import { meterSearch, searchLimitsFromEnv } from './api/_lib/searchMeter';
import { resolveDurableStore } from './api/_adobe/durableStore';
import { isPrivateDevPath } from './scripts/dev-private-paths';
import {
  ADOBE_MAX_BODY_BYTES,
  getAdobeJobStatus,
  limitsFromEnv,
  submitAdobeJob,
} from './api/_adobe/jobs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
async function startServer() {
  const app = express();
  // Media uploads need the larger limit; mount it before the general 1 MB parser,
  // otherwise the general parser consumes the body first and rejects >1 MB uploads.
  app.use('/api/media', express.json({ limit: '6mb' }));
  // Adobe job requests are small, strictly validated JSON.
  app.use('/api/adobe/photoshop/job', express.json({ limit: ADOBE_MAX_BODY_BYTES }));
  app.use(express.json({ limit: '1mb' }));

  const startedAt = new Date().toISOString();

  // Route through the same dispatcher as the Vercel function so store-read failures
  // return a non-cacheable 503 instead of an unhandled rejection.
  app.all('/api/media/:endpoint', async (req, res) => {
    try {
      await mediaApiHandler(req, res);
    } catch (err) {
      console.error('[api/media] unhandled error:', err instanceof Error ? err.message : err);
      if (!res.headersSent) {
        res.set('Cache-Control', 'no-store');
        res.status(500).json({ error: 'Media service error.' });
      }
    }
  });

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
      status: 'ok',
      service: 'the-creston-hill-editorial',
      mode: IS_PROD ? 'production' : 'development',
      startedAt,
    });
  });

  // Same handlers as the Vercel functions in api/site-gate/* (single source of truth).
  app.all('/api/site-gate/status', (req, res) => siteGateStatusHandler(req, res));
  app.all('/api/site-gate/unlock', (req, res) => siteGateUnlockHandler(req, res));
  app.all('/api/site-gate/lock', (req, res) => siteGateLockHandler(req, res));

  app.get('/api/maps-config', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.json({ apiKey });
  });

  app.all('/api/flags', flagsHandler);
  app.all('/.well-known/vercel/flags', flagsDiscoveryHandler);
  app.all('/api/flags-discovery', flagsDiscoveryHandler);
  app.all('/api/enquiries', (req, res) => enquiryHandler(req, res));

  const VALID_CATEGORIES: ReadonlySet<string> = new Set([
    'all',
    'properties',
    'masterplan',
    'legacy',
    'lifestyle',
    'location',
    'enquiry',
  ]);

  // Shared (cross-instance) metering for paid Gemini calls; resolved once so the
  // local-development memory store persists across requests.
  const searchMeterStore = resolveDurableStore(process.env, 'search-metering');
  const searchLimits = searchLimitsFromEnv();
  const searchConcurrency = createConcurrencyGuard(4);

  app.post('/api/search', async (req, res) => {
    if (!isSiteGateUnlocked(req)) {
      res.status(401).json({ ok: false, message: 'Pre-publish access password required.' });
      return;
    }

    const rawQuery = typeof req.body?.query === 'string' ? req.body.query : '';
    const query = normalizeSearchQuery(rawQuery);
    const lang: SearchLang = req.body?.lang === 'th' ? 'th' : 'en';
    const rawCategory = typeof req.body?.category === 'string' ? req.body.category : 'all';
    const category: SearchCategory = VALID_CATEGORIES.has(rawCategory)
      ? (rawCategory as SearchCategory)
      : 'all';

    if (!query) {
      res.status(400).json({
        ok: false,
        message:
          lang === 'th'
            ? 'กรุณาระบุคำค้นหาสำหรับข้อมูลที่ต้องการ'
            : 'Please enter a search query to explore the estate documentation.',
      });
      return;
    }

    const estateMatches = searchEstateDocuments(query, lang, category, 8);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    // Paid provider calls are metered: per-client and global budgets plus a
    // concurrency cap. When exhausted, answer from local estate documents only.
    const clientKey = String(req.ip || req.socket.remoteAddress || 'unknown');
    const decision = apiKey ? await meterSearch(searchMeterStore, clientKey, searchLimits) : 'unavailable';
    const slot = decision === 'allowed' && searchConcurrency.tryAcquire();
    if (apiKey && !slot) {
      res.status(200).json({
        ok: true,
        query,
        estateMatches,
        summary: null,
        webSources: [],
        searchQueries: [],
        googleSearchStatus: 'rate_limited',
        googleSearchError:
          lang === 'th'
            ? 'มีการค้นหาจำนวนมากในขณะนี้ แสดงผลลัพธ์จากเอกสารโครงการโดยตรง'
            : 'Search is busy right now. Showing direct matches from official estate documentation.',
      });
      return;
    }

    if (!apiKey) {
      res.status(200).json({
        ok: true,
        query,
        estateMatches,
        summary: null,
        webSources: [],
        searchQueries: [],
        googleSearchStatus: 'unavailable',
        googleSearchError:
          lang === 'th'
            ? 'บริการ Google Search ยังไม่ได้ตั้งค่าคีย์ API ในสภาพแวดล้อมเซิร์ฟเวอร์ แสดงผลลัพธ์จากเอกสารโครงการโดยตรง'
            : 'Google Search grounding requires a configured GEMINI_API_KEY in Settings > Secrets. Showing direct matches from official estate documentation.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: buildEstateContextPrompt(query, estateMatches, lang),
        config: {
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are the Estate Documentation Desk for The Creston Hill, Khao Yai. Ground answers in the provided official estate documentation. Never invent floor plans, pricing, or unverified dimensions, and always state clearly that The Creston Hill offers private land plots governed by estate building guidelines.',
        },
      });

      const groundingMeta = response.candidates?.[0]?.groundingMetadata;
      const webSources = extractGroundingSources(groundingMeta?.groundingChunks);
      const searchQueries = Array.isArray(groundingMeta?.webSearchQueries)
        ? groundingMeta.webSearchQueries.filter((q): q is string => typeof q === 'string')
        : [];

      res.status(200).json({
        ok: true,
        query,
        estateMatches,
        summary: response.text?.trim() || null,
        webSources,
        searchQueries,
        googleSearchStatus: 'ok',
        googleSearchError: null,
      });
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : 'Google Search service error';
      console.error('[api/search] Google Search grounding failed:', rawMsg);

      const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(rawMsg);
      const isAuth = /403|400|PERMISSION_DENIED|API_KEY_INVALID|API key/i.test(rawMsg);

      let friendlyError: string;
      if (isQuota) {
        friendlyError =
          lang === 'th'
            ? 'โควต้าการใช้งาน Google Search บนคีย์ API ปัจจุบันเต็มชั่วคราว ท่านสามารถเลือกคีย์ API แบบมีโควต้าสูงขึ้นใน Settings > Secrets โดยผลลัพธ์จากเอกสารโครงการด้านซ้ายยังคงใช้งานได้ตามปกติ'
            : 'Google Search quota has been reached on the current API tier. You can select a billing-enabled API key in Settings > Secrets to increase quota; direct estate documentation results remain available alongside.';
      } else if (isAuth) {
        friendlyError =
          lang === 'th'
            ? 'คีย์ API สำหรับ Google Search ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน กรุณาตรวจสอบคีย์ใน Settings > Secrets'
            : 'The configured API key could not be authenticated for Google Search. Please verify your API key in Settings > Secrets.';
      } else {
        friendlyError =
          lang === 'th'
            ? 'บริการ Google Search ไม่สามารถเชื่อมต่อได้ชั่วคราว กรุณาลองใหม่อีกครั้งในภายหลัง'
            : 'Google Search grounding is temporarily unavailable. Please try again in a moment.';
      }

      res.status(200).json({
        ok: true,
        query,
        estateMatches,
        summary: null,
        webSources: [],
        searchQueries: [],
        googleSearchStatus: 'error',
        googleSearchError: friendlyError,
      });
    } finally {
      searchConcurrency.release();
    }
  });

  // --- Adobe Developer Console (Server-to-Server IMS OAuth + Photoshop / Firefly Helper) ---
  let adobeTokenCache: { token: string; expiresAt: number } | null = null;

  async function getAdobeAccessToken(): Promise<string> {
    const clientId = (process.env.ADOBE_CLIENT_ID || '').trim();
    const clientSecret = (process.env.ADOBE_CLIENT_SECRET || '').trim();
    const scopes = (
      process.env.ADOBE_SCOPES || 'openid,AdobeID,firefly_api,ff_apis,read_organizations'
    ).trim();

    if (!clientId || !clientSecret) {
      throw new Error('ADOBE_CLIENT_ID and ADOBE_CLIENT_SECRET must be set in .env');
    }

    if (adobeTokenCache && Date.now() < adobeTokenCache.expiresAt - 60_000) {
      return adobeTokenCache.token;
    }

    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      scope: scopes,
    });

    const tokenRes = await fetch('https://ims-na1.adobelogin.com/ims/token/v3', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!tokenRes.ok) {
      const detail = await tokenRes.text().catch(() => '');
      throw new Error(`Adobe IMS token error (${tokenRes.status}): ${detail.slice(0, 200)}`);
    }

    const data = (await tokenRes.json()) as { access_token: string; expires_in?: number };
    const expiresInSec = typeof data.expires_in === 'number' ? data.expires_in : 3600;
    adobeTokenCache = {
      token: data.access_token,
      expiresAt: Date.now() + expiresInSec * 1000,
    };
    return data.access_token;
  }

  app.get('/api/adobe/status', (_req, res) => {
    const configured = Boolean(
      (process.env.ADOBE_CLIENT_ID || '').trim() && (process.env.ADOBE_CLIENT_SECRET || '').trim(),
    );
    res.status(200).json({
      configured,
      scopes: (process.env.ADOBE_SCOPES || 'openid,AdobeID,firefly_api,ff_apis,read_organizations').split(','),
    });
  });

  app.get('/api/auth/callback/adobe', (req, res) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const error = typeof req.query.error === 'string' ? req.query.error : '';
    if (error) {
      res.status(400).json({ ok: false, error });
      return;
    }
    res.status(200).json({
      ok: Boolean(code),
      message: code
        ? 'Adobe OAuth authorization code received on server.'
        : 'Adobe OAuth callback endpoint is active.',
    });
  });

  // Owner-only, allowlisted Adobe jobs. See api/_adobe/jobs.ts: the browser names an
  // operation; the server fixes the Adobe destination, meters usage in shared storage
  // and binds each job to the session that created it.
  const adobeStore = resolveDurableStore(process.env, 'adobe-jobs');
  const adobeJobDeps = () => ({
    store: adobeStore,
    fetchImpl: fetch,
    getAccessToken: getAdobeAccessToken,
    clientId: (process.env.ADOBE_CLIENT_ID || '').trim(),
    limits: limitsFromEnv(),
    log: (message: string) => console.warn(message),
  });

  app.post('/api/adobe/photoshop/job', async (req, res) => {
    const out = await submitAdobeJob({ headers: req.headers, body: req.body }, adobeJobDeps());
    res.set('Cache-Control', 'no-store');
    res.status(out.status).json(out.body);
  });

  app.get('/api/adobe/photoshop/job-status', async (req, res) => {
    const out = await getAdobeJobStatus(
      { headers: req.headers, query: req.query as Record<string, unknown> },
      adobeJobDeps(),
    );
    res.set('Cache-Control', 'no-store');
    res.status(out.status).json(out.body);
  });

  app.get('/api/concierge/history', (_req, res) => {
    res.status(200).json([]);
  });

  app.get('/api/auth/me', (_req, res) => {
    res.status(200).json({ authenticated: false, user: null });
  });

  app.all('/api/*', (_req, res) => {
    res.status(503).json({
      detail: 'External estate backend service is not configured in preview.',
    });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    const publicDir = path.resolve(__dirname, 'public');

    // Only Vite content-hashed JS/CSS chunks are immutable; unhashed media & HTML must revalidate immediately.
    const setAssetCacheHeaders = (res: express.Response, filePath: string) => {
      if (/-[A-Za-z0-9_-]{8}\.(js|css)$/.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      }
    };

    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        index: false,
        setHeaders: setAssetCacheHeaders,
      }),
    );
    app.use(express.static(distDir, { index: false, setHeaders: setAssetCacheHeaders }));
    app.use(express.static(publicDir, { index: false, setHeaders: setAssetCacheHeaders }));

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.set({
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      });
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    // Local CMS and session storage live under .data/; refuse any URL that
    // reaches into it (directly, via /@fs/ or encoded) before Vite sees it.
    app.use((req, res, next) => {
      if (isPrivateDevPath(req.originalUrl || req.url || '')) {
        res.status(404).end();
        return;
      }
      next();
    });
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THE CRESTON HILL server listening on http://localhost:${PORT}`);
    const nets = os.networkInterfaces();
    for (const addrs of Object.values(nets)) {
      for (const addr of addrs ?? []) {
        if (addr.family === 'IPv4' && !addr.internal) {
          console.log(`  iPhone / LAN URL: http://${addr.address}:${PORT}`);
        }
      }
    }
    const host = os.hostname().replace(/\.local$/i, '');
    if (host) {
      console.log(`  iPhone Bonjour:   http://${host}.local:${PORT}`);
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
