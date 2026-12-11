// Browser checks against a production build: every public route in EN and TH at phone, tablet and
// desktop widths — renders without errors, no horizontal scroll, axe accessibility scan — plus
// floor-plan exposure (no plan files in the build, plan-like URLs fall through to Not Found).
// Usage: yarn build && node scripts/site-check.mjs   (needs Playwright with a Chromium browser)
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, extname, resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BUILD = resolve("build");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml" };

// The 15 directive routes, plus the legal pages and two legacy addresses that must keep working.
const ROUTES = [
  "/", "/estate", "/legacy", "/masterplan", "/collections",
  "/collections/creston-i", "/collections/creston-ii", "/collections/creston-iii", "/collections/creston-iv",
  "/collections/land", "/experiences", "/lifestyles", "/partnered-developments", "/location", "/enquire",
  "/privacy", "/terms", "/enquiry", "/collections/a", "/design/ivory",
];
const VIEWPORTS = [
  { name: "phone", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

// Static server with SPA fallback, like the production host.
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = join(BUILD, path);
  if (!file.startsWith(BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = join(BUILD, "index.html");
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const failures = [];
const notes = [];
const fail = (m) => failures.push(m);

// 1. Floor-plan exposure in the build output.
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]));
const planFiles = files(BUILD).filter((f) => /(floor[-_ ]?plan|[-_]plan[-_.\d])/i.test(f.slice(BUILD.length)) && !/masterplan/i.test(f));
planFiles.forEach((f) => fail(`floor plan file in public build: ${f.slice(BUILD.length)}`));

const browser = await chromium.launch();
for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: "reduce" });
  const page = await context.newPage();
  // Third-party frames (Google Maps) are outside this site; block them so the run is offline and deterministic.
  await page.route(/google\.com|googleapis|gstatic/, (r) => (r.request().resourceType() === "stylesheet" || r.request().resourceType() === "font" ? r.abort() : r.fulfill({ status: 204, body: "" })));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text()) && errors.push(m.text()));

  for (const lang of ["", "/th"]) {
    for (const route of ROUTES) {
      const url = lang + (route === "/" && lang ? "" : route);
      const label = `${vp.name} ${url || "/"}`;
      errors.length = 0;
      await page.goto(BASE + (url || "/"), { waitUntil: "networkidle" });
      await page.waitForSelector("main#main", { timeout: 10000 });
      await page.waitForTimeout(300);
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        notFound: Boolean(document.querySelector('[data-testid="not-found-page"]')),
        h1: document.querySelectorAll("h1").length,
        lang: document.documentElement.lang,
        floor: [...document.querySelectorAll("img")].filter((i) => /floor[-_ ]?plan/i.test(i.src)).length,
        // Copy or data keys that no longer exist render as "undefined"/"NaN"; empty buttons and links have no name.
        broken: (document.body.innerText.match(/\b(undefined|NaN|\[object Object\])\b/g) || []).length,
        empty: [...document.querySelectorAll("main a, main button")].filter((el) => !el.textContent.trim() && !el.getAttribute("aria-label") && !el.querySelector("img[alt]:not([alt=''])")).length,
      }));
      if (state.notFound) fail(`${label}: rendered Not Found`);
      if (state.overflow > 1) fail(`${label}: horizontal overflow of ${state.overflow}px`);
      if (state.h1 !== 1) fail(`${label}: ${state.h1} h1 elements`);
      if (state.floor) fail(`${label}: floor plan image on page`);
      if (state.broken) fail(`${label}: "undefined"/"NaN" rendered in page text`);
      if (state.empty) fail(`${label}: ${state.empty} link(s)/button(s) with no text or label`);
      if (lang && state.lang !== "th") fail(`${label}: html lang is "${state.lang}"`);
      errors.forEach((e) => fail(`${label}: console error: ${e}`));

      if (vp.name !== "tablet") {
        await page.addScriptTag({ content: AXE });
        const result = await page.evaluate(async () => {
          // eslint-disable-next-line no-undef
          const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] }, resultTypes: ["violations"] });
          return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, target: v.nodes[0]?.target?.join(" ") }));
        });
        for (const v of result) {
          const line = `${label}: axe ${v.id} (${v.impact}) ×${v.n} e.g. ${v.target}`;
          if (v.impact === "critical" || v.impact === "serious") fail(line);
          else notes.push(line);
        }
      }
    }
  }

  // Plan-like URLs must not serve anything but the Not Found page.
  for (const probe of ["/floor-plans", "/collections/a/floor-plan", "/assets/type-a-floor-plan.webp"]) {
    await page.goto(BASE + probe, { waitUntil: "networkidle" });
    const ok = await page.evaluate(() => Boolean(document.querySelector('[data-testid="not-found-page"]')) || document.contentType !== "text/html" ? true : !document.querySelector("main#main"));
    const nf = await page.$('[data-testid="not-found-page"]');
    if (!nf && ok !== true) fail(`${vp.name} ${probe}: does not resolve to Not Found`);
    if (!nf) notes.push(`${vp.name} ${probe}: no Not Found marker (check manually)`);
  }
  await context.close();
}
await browser.close();
server.close();

notes.forEach((n) => console.log(`note: ${n}`));
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n` + failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log(`\nSite check: OK — ${ROUTES.length} routes × EN/TH × ${VIEWPORTS.length} viewports, no floor plan files.`);
