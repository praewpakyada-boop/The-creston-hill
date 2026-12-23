import { next } from '@vercel/functions';
import { isSiteGateEnabled } from './src/utils/siteGate.js';
import { isSiteGateUnlocked, siteGateUnlockHandler } from './api/_site-gate/handlers.js';

// No static-file exclusions: bundles and media are pre-publication content too.
export const config = { runtime: 'nodejs', matcher: '/:path*' };
const gateEndpoints = new Set(['/api/site-gate/status', '/api/site-gate/unlock', '/api/site-gate/lock']);
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function gatePage(returnTo: string, error = false): Response {
  const th = returnTo === '/th' || returnTo.startsWith('/th/');
  const title = th ? 'กรุณากรอกรหัสผ่านเพื่อเข้าชม' : 'Pre-publication access';
  return new Response(`<!doctype html><html lang="${th ? 'th' : 'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The Creston Hill — ${title}</title>
<style>body{background:#f7f2ea;color:#263c2f;font:18px system-ui;margin:0;min-height:100vh;display:grid;place-items:center}main{max-width:28rem;padding:2rem}input,button{font:inherit;padding:.7rem;box-sizing:border-box;width:100%;margin-top:1rem}button{background:#263c2f;color:white;border:0}label{display:block}</style>
<main><p>The Creston Hill</p><h1>${title}</h1>${error ? `<p role="alert">${th ? 'รหัสผ่านไม่ถูกต้อง กรุณาลองอีกครั้ง' : 'Incorrect password. Please try again.'}</p>` : ''}
<form method="post" action="/__site-access"><input type="hidden" name="returnTo" value="${escapeHtml(returnTo)}"><label>${th ? 'รหัสผ่าน' : 'Password'}<input type="password" name="password" autocomplete="current-password" required></label><button>${th ? 'เข้าชม' : 'Continue'}</button></form></main></html>`, { status: 401, headers });
}

export default async function middleware(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const req = { headers: Object.fromEntries(request.headers), secure: url.protocol === 'https:' };
  if (url.pathname === '/__site-access') {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } });
    if (request.headers.get('origin') !== url.origin) return new Response(null, { status: 403, headers });
    let form: FormData;
    try { form = await request.formData(); } catch { return new Response(null, { status: 400, headers }); }
    // Redirect only within this deployment, never to a caller-supplied origin.
    let returnTo = '/';
    try {
      const target = new URL(String(form.get('returnTo') || '/'), url);
      if (target.origin === url.origin) returnTo = target.pathname + target.search;
    } catch { /* Keep the same-origin fallback for malformed targets. */ }
    const responseHeaders = new Headers(headers);
    let status = 0;
    await siteGateUnlockHandler({ ...req, method: 'POST', body: { password: form.get('password'), lang: returnTo.startsWith('/th') ? 'th' : 'en' } }, {
      setHeader: (key, value) => { responseHeaders.set(key, value); },
      status: (code) => { status = code; return { json: () => {} }; },
    });
    if (status !== 200) return gatePage(returnTo, true);
    responseHeaders.set('Location', returnTo);
    return new Response(null, { status: 303, headers: responseHeaders });
  }
  if (gateEndpoints.has(url.pathname)) return next();
  // Flags Explorer uses its own cryptographic access proof; bypass only its metadata endpoints.
  if (url.pathname === '/.well-known/vercel/flags' || url.pathname === '/api/flags-discovery') return next();
  if (!isSiteGateEnabled(process.env)) return next();
  if (isSiteGateUnlocked(req)) return next({ headers: { 'Cache-Control': 'private, no-store' } });
  if ((request.method === 'GET' || request.method === 'HEAD') && request.headers.get('accept')?.includes('text/html')) {
    const page = gatePage(url.pathname + url.search);
    return request.method === 'HEAD' ? new Response(null, { status: page.status, headers: page.headers }) : page;
  }
  return Response.json({ error: 'Pre-publication access password required.' }, { status: 401, headers: { ...headers, 'Content-Type': 'application/json' } });
}
