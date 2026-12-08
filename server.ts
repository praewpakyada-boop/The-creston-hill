import 'dotenv/config';
import express from 'express';
import os from 'node:os';
import path from 'path';
import { fileURLToPath } from 'url';
import enquiryHandler from './api/enquiries';
import {
  buildSiteGateCookieHeader,
  createSiteGateToken,
  getConfiguredSitePassword,
  isSiteGateEnabled,
  verifySiteGateCookie,
  verifySitePassword,
} from './src/utils/siteGate';
import {
  buildEstateContextPrompt,
  extractGroundingSources,
  normalizeSearchQuery,
  searchEstateDocuments,
  type SearchCategory,
  type SearchLang,
} from './src/lib/estateSearch';

import mediaAuthHandler from './api/_media/handlers/auth';
import mediaStateHandler from './api/_media/handlers/state';
import mediaUploadHandler from './api/_media/handlers/upload';
import mediaUploadTokenHandler from './api/_media/handlers/upload-token';
import mediaUploadCompleteHandler from './api/_media/handlers/upload-complete';
import mediaAssetHandler from './api/_media/handlers/asset';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const startedAt = new Date().toISOString();

  app.use('/api/media', express.json({ limit: '6mb' }));
  app.all('/api/media/auth', (req, res) => mediaAuthHandler(req, res));
  app.all('/api/media/state', (req, res) => mediaStateHandler(req, res));
  app.all('/api/media/upload', (req, res) => mediaUploadHandler(req, res));
  app.all('/api/media/upload-token', (req, res) => mediaUploadTokenHandler(req, res));
  app.all('/api/media/upload-complete', (req, res) => mediaUploadCompleteHandler(req, res));
  app.all('/api/media/asset', (req, res) => mediaAssetHandler(req, res));

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
      status: 'ok',
      service: 'the-creston-hill-editorial',
      mode: IS_PROD ? 'production' : 'development',
      startedAt,
    });
  });

  app.get('/api/site-gate/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const enabled = isSiteGateEnabled(process.env);
    if (!enabled) {
      res.json({ enabled: false, unlocked: true });
      return;
    }
    const configured = getConfiguredSitePassword(process.env);
    const unlocked = verifySiteGateCookie(
      req.headers.cookie,
      configured,
      process.env.SITE_ACCESS_SECRET,
    );
    res.json({ enabled: true, unlocked });
  });

  app.post('/api/site-gate/unlock', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const lang = req.body?.lang === 'th' ? 'th' : 'en';
    const enabled = isSiteGateEnabled(process.env);
    if (!enabled) {
      res.status(200).json({ ok: true, enabled: false });
      return;
    }

    const candidate = typeof req.body?.password === 'string' ? req.body.password : '';
    const configured = getConfiguredSitePassword(process.env);
    if (!verifySitePassword(candidate, configured)) {
      res.status(401).json({
        ok: false,
        message:
          lang === 'th'
            ? 'ข้อผิดพลาด: รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง'
            : 'Error: Incorrect password. Please check your password and try again.',
      });
      return;
    }

    const token = createSiteGateToken(configured, process.env.SITE_ACCESS_SECRET);
    const isHttps = req.secure || req.get('x-forwarded-proto') === 'https';
    res.setHeader('Set-Cookie', buildSiteGateCookieHeader(token, { secure: isHttps }));
    res.status(200).json({ ok: true, enabled: true });
  });

  app.post('/api/site-gate/lock', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const isHttps = req.secure || req.get('x-forwarded-proto') === 'https';
    res.setHeader('Set-Cookie', buildSiteGateCookieHeader('', { secure: isHttps, maxAge: 0 }));
    res.status(200).json({ ok: true });
  });

  app.get('/api/maps-config', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.json({ apiKey });
  });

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

  app.post('/api/search', async (req, res) => {
    if (isSiteGateEnabled(process.env)) {
      const configured = getConfiguredSitePassword(process.env);
      const unlocked = verifySiteGateCookie(
        req.headers.cookie,
        configured,
        process.env.SITE_ACCESS_SECRET,
      );
      if (!unlocked) {
        res.status(401).json({ ok: false, message: 'Pre-publish access password required.' });
        return;
      }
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
      const { GoogleGenAI, ThinkingLevel } = await import('@google/genai');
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

  app.post('/api/adobe/photoshop/job', async (req, res) => {
    try {
      const endpoint = typeof req.body?.endpoint === 'string' ? req.body.endpoint.trim() : '';
      const payload = req.body?.payload;
      if (!endpoint || !/^https:\/\/(image\.adobe\.io|firefly-api\.adobe\.io)\//.test(endpoint)) {
        res.status(400).json({
          detail: 'Endpoint must target https://image.adobe.io/ or https://firefly-api.adobe.io/.',
        });
        return;
      }
      const token = await getAdobeAccessToken();
      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-api-key': (process.env.ADOBE_CLIENT_ID || '').trim(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload || {}),
      });
      const text = await apiRes.text();
      res.status(apiRes.status).type('application/json').send(text);
    } catch (err) {
      res.status(502).json({
        detail: err instanceof Error ? err.message : 'Adobe API request failed.',
      });
    }
  });

  app.get('/api/adobe/photoshop/job-status', async (req, res) => {
    try {
      const statusUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
      if (!statusUrl || !/^https:\/\/(image\.adobe\.io|firefly-api\.adobe\.io)\//.test(statusUrl)) {
        res.status(400).json({ detail: 'Invalid Adobe job status URL.' });
        return;
      }
      const token = await getAdobeAccessToken();
      const apiRes = await fetch(statusUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-api-key': (process.env.ADOBE_CLIENT_ID || '').trim(),
        },
      });
      const text = await apiRes.text();
      res.status(apiRes.status).type('application/json').send(text);
    } catch (err) {
      res.status(502).json({
        detail: err instanceof Error ? err.message : 'Adobe job status check failed.',
      });
    }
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

  let viteServer: { middlewares: express.RequestHandler; close: () => Promise<void> } | null = null;
  let viteInitPromise: Promise<{ middlewares: express.RequestHandler; close: () => Promise<void> }> | null = null;

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    const publicDir = path.resolve(__dirname, 'public');

    // Content-hashed JS/CSS chunks and fingerprinted /_opt/*.webp variants are immutable; unhashed media & HTML revalidate.
    const setAssetCacheHeaders = (res: express.Response, filePath: string) => {
      if (
        /-[A-Za-z0-9_-]{8}\.(js|css)$/.test(filePath) ||
        /-[0-9]+w-[a-f0-9]{8}\.webp$/.test(filePath)
      ) {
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
    // Warm Vite in the background so port 3000 binds immediately without blocking on watchers.
    viteInitPromise = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          plugins: [
            {
              name: 'disable-vite-client-hmr-ws',
              enforce: 'post',
              transform(code, id) {
                if (
                  id.endsWith('/vite/dist/client/client.mjs') ||
                  id.endsWith('\\vite\\dist\\client\\client.mjs') ||
                  id === '/@vite/client'
                ) {
                  return code.replace(
                    'transport.connect(createHMRHandler(handleMessage));',
                    '/* HMR WebSocket connection disabled (server.hmr = false) */',
                  );
                }
              },
            },
          ],
          server: {
            middlewareMode: true,
            allowedHosts: true,
            hmr: false,
            ws: false,
            watch: null,
          },
          appType: 'spa',
        }),
      )
      .then((server) => {
        viteServer = server;
        return server;
      });

    viteInitPromise.catch((err) => {
      console.error('Failed to initialise Vite dev middleware:', err);
    });

    app.use((req, res, next) => {
      if (viteServer) {
        viteServer.middlewares(req, res, next);
        return;
      }
      viteInitPromise!
        .then((server) => server.middlewares(req, res, next))
        .catch(next);
    });
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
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

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}; shutting down THE CRESTON HILL server...`);

    const forceExitTimer = setTimeout(() => {
      process.exit(1);
    }, 5000);
    forceExitTimer.unref();

    const closeVite = () =>
      (viteServer ? viteServer.close() : Promise.resolve()).catch((err) => {
        console.error('Error closing Vite server:', err);
      });

    httpServer.close(() => {
      void closeVite().finally(() => {
        clearTimeout(forceExitTimer);
        process.exit(0);
      });
    });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
