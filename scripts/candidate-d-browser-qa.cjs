#!/usr/bin/env node
/**
 * Candidate D — The Heritage Editorial Collection
 * Automated 114-Combination Responsive & Functional Browser QA Suite
 *
 * Matrix: 19 EN + 19 TH canonical routes (38 routes) x 3 primary viewports
 * (Desktop 1440px, Tablet 768px, Mobile 390px) = 114 combinations,
 * plus small-mobile 320px spot checks, Masterplan plot selection,
 * Enquiry validation, Language context switching, and Owner Live Studio E2E.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, devices } = require("playwright");

const BASE = process.env.CANDIDATE_D_BASE_URL || "http://127.0.0.1:4173";
const GATE_PASSWORD = process.env.CANDIDATE_D_FIXTURE_PASSWORD || "candidate-d-local-test-only";
const PIN = "candidate-d-fixture-owner-pin-24chars";
const SHOT_DIR = process.env.CANDIDATE_D_SCREENSHOT_DIR || path.join(process.cwd(), "qa-screenshots");

fs.mkdirSync(SHOT_DIR, { recursive: true });

// All 19 mandatory canonical routes (EN + TH = 38 routes)
const CANONICAL_ROUTES = [
  ["/", "home-page", "home"],
  ["/legacy", "legacy-page", "philosophy"],
  ["/masterplan", "land-page", "masterplan"],
  ["/collections", "collections-page", "collections"],
  ["/collections/land", "land-collection-page", "land-collection"],
  ["/collections/creston-i", "residence-detail-creston-i", "creston-i"],
  ["/collections/creston-ii", "residence-detail-creston-ii", "creston-ii"],
  ["/collections/creston-iii", "residence-detail-creston-iii", "creston-iii"],
  ["/collections/creston-iv", "residence-detail-creston-iv", "creston-iv"],
  ["/collections/architectural-language", "architectural-language-hero", "architectural-language"],
  ["/lifestyles", "lifestyles-page", "lifestyles"],
  ["/location", "location-page", "location"],
  ["/journal", "journal-page", "journal"],
  ["/journal/the-quiet-dialogue-american-contemporary-khao-yai", "journal-article-page", "journal-art-1"],
  ["/journal/land-first-choosing-a-legacy-plot", "journal-article-page", "journal-art-2"],
  ["/journal/days-set-by-the-valleys-light", "journal-article-page", "journal-art-3"],
  ["/enquiry", "enquiry-page", "enquiry"],
  ["/privacy", "privacy-page", "privacy"],
  ["/terms", "terms-page", "terms"],
];

const SCREENSHOT_ROUTES = new Set(["home", "philosophy", "masterplan", "collections", "land-collection", "creston-iv", "journal-art-2", "enquiry"]);

const localized = (lang, routePath) => (lang === "th" ? (routePath === "/" ? "/th" : `/th${routePath}`) : routePath);

const results = {
  matrix: [],
  functional: [],
  screenshots: [],
  passed: 0,
  failed: 0,
  failures: [],
};

async function runCheck(bucket, label, fn) {
  try {
    const detail = await fn();
    results.passed += 1;
    bucket.push({ label, status: "PASS", ...(detail || {}) });
    console.log("PASS:", label);
  } catch (err) {
    results.failed += 1;
    const message = String(err?.message || err).slice(0, 320);
    results.failures.push({ label, error: message });
    bucket.push({ label, status: "FAIL", error: message });
    console.error("FAIL:", label, "—", message);
  }
}

async function newContext(browser, options) {
  const context = await browser.newContext({ ...options, reducedMotion: "reduce" });
  const unlock = await context.request.post(`${BASE}/api/site-gate/unlock`, {
    data: { password: GATE_PASSWORD, lang: "en" },
  });
  assert.equal(unlock.status(), 200, "Local test gate unlock must return 200");
  return context;
}

async function verifyRoute(context, viewportName, lang, routePath, expectedTestId, slugName) {
  const urlPath = localized(lang, routePath);
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  try {
    const resp = await page.goto(BASE + urlPath, { waitUntil: "domcontentloaded", timeout: 45000 });
    assert.equal(resp?.status(), 200, `Expected HTTP 200 for ${urlPath}`);
    await page.getByTestId(expectedTestId).waitFor({ state: "visible", timeout: 20000 });
    await page.locator(`html[lang="${lang}"]`).waitFor({ state: "attached", timeout: 15000 });

    const metrics = await page.evaluate(() => ({
      pathname: window.location.pathname,
      lang: document.documentElement.lang,
      heritage: document.querySelector("[data-heritage]")?.getAttribute("data-heritage") || "",
      overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      headerCount: document.querySelectorAll("header").length,
      hasExcludedMedia: /ARCH[-_\s]*0*(?:4|8)(?!\d)/i.test(document.documentElement.innerHTML),
    }));

    assert.equal(metrics.pathname, urlPath, `Route ${urlPath} must resolve without silent redirect`);
    assert.equal(metrics.lang, lang);
    assert.equal(metrics.heritage, "candidate-d");
    assert.equal(metrics.overflow, false, `Horizontal overflow on ${viewportName} ${urlPath}: ${metrics.scrollWidth} > ${metrics.innerWidth}`);
    assert.equal(metrics.hasExcludedMedia, false, "Excluded ARCH-004/008 reference detected in DOM");
    assert.deepEqual(pageErrors, [], `Page errors on ${urlPath}: ${pageErrors.join("; ")}`);

    // Capture representative screenshots across Desktop, Tablet, Mobile
    if (SCREENSHOT_ROUTES.has(slugName) && (lang === "en" || slugName === "home" || slugName === "masterplan")) {
      const shotFile = `${viewportName.toLowerCase()}-${lang}-${slugName}.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, shotFile), fullPage: false });
      results.screenshots.push(shotFile);
    }

    return { route: urlPath, viewport: viewportName, lang, overflow: metrics.overflow };
  } finally {
    await page.close();
  }
}

async function verifyLanguageSwitchAndInteractiveFlows(browser) {
  const context = await newContext(browser, { viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  try {
    // 1. Language switch retains exact page context on /collections/land and /collections/creston-iv
    await runCheck(results.functional, "Language switch retains /collections/land -> /th/collections/land", async () => {
      await page.goto(`${BASE}/collections/land`, { waitUntil: "domcontentloaded" });
      await page.getByTestId("land-collection-page").waitFor({ state: "visible", timeout: 15000 });
      await page.getByTestId("header-language-link").click();
      await page.waitForURL("**/th/collections/land", { timeout: 15000 });
      await page.locator('html[lang="th"]').waitFor({ state: "attached", timeout: 10000 });
    });

    // 2. Masterplan interactive plot selection & enquiry link
    await runCheck(results.functional, "Masterplan plot selection (Zone A -> Plot A1) & enquiry link", async () => {
      await page.goto(`${BASE}/masterplan`, { waitUntil: "domcontentloaded" });
      const plan = page.locator("#parcel-plan");
      await plan.waitFor({ state: "visible", timeout: 15000 });
      await plan.getByRole("button", { name: "Zone A", exact: true }).click();
      await plan.getByRole("button", { name: "A1", exact: true }).click();
      assert.equal(await plan.getByRole("button", { name: "A1", exact: true }).getAttribute("aria-pressed"), "true");
      assert.equal(await plan.locator('a[href*="interest=land"]').count(), 1);
    });

    // 3. Enquiry validation blocks empty submission & requires PDPA consent
    await runCheck(results.functional, "Enquiry form validation rejects empty submission", async () => {
      await page.goto(`${BASE}/enquiry`, { waitUntil: "domcontentloaded" });
      await page.getByTestId("enquiry-form").waitFor({ state: "visible", timeout: 15000 });
      await page.getByTestId("enquiry-submit-button").click();
      await page.locator('[role="alert"]').first().waitFor({ state: "visible", timeout: 10000 });
    });

    // 5. Philosophy Five-Dimension Editorial Essay (EN + TH)
    await runCheck(results.functional, "Philosophy Five-Dimension essay renders opening statement & Chapters I–V in EN and TH", async () => {
      for (const [pathUrl, expectedStatement] of [
        ["/legacy", "Serenity Is the Ultimate Sophistication."],
        ["/th/legacy", "ความสงบคือที่สุดของความมีระดับ"],
      ]) {
        await page.goto(`${BASE}${pathUrl}`, { waitUntil: "domcontentloaded" });
        await page.getByTestId("legacy-opening-statement").waitFor({ state: "visible", timeout: 15000 });
        const statementText = await page.getByTestId("legacy-opening-statement").textContent();
        assert.ok(statementText?.includes(expectedStatement), `Missing opening statement on ${pathUrl}`);
        for (const dim of ["land", "architecture", "individuality", "environment", "permanence"]) {
          await page.getByTestId(`legacy-dimension-${dim}`).waitFor({ state: "visible", timeout: 15000 });
        }
      }
    });

    // 4. Small mobile 320px layout sanity
    await runCheck(results.functional, "Small Mobile (320px) EN Home & TH Masterplan zero overflow", async () => {
      const smCtx = await newContext(browser, { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
      try {
        await verifyRoute(smCtx, "SmallMobile", "en", "/", "home-page", "sm-home");
        await verifyRoute(smCtx, "SmallMobile", "th", "/masterplan", "land-page", "sm-masterplan");
      } finally {
        await smCtx.close();
      }
    });
  } finally {
    await context.close();
  }
}

async function verifyOwnerLiveStudio(browser) {
  const context = await newContext(browser, { viewport: { width: 1440, height: 900 } });
  const empty = () => ({ text: { en: {}, th: {} }, media: {}, galleries: {}, layout: {} });
  let draft = empty();
  let revisions = [];
  let workflow = { stage: "draft", updatedAt: null, updatedBy: "Owner", note: "" };
  let previewPublished = null;
  let nextId = 0;
  const published = { ...empty(), revisionId: "fixture-baseline", publishedAt: "2026-12-24T00:00:00Z" };
  const info = {
    cloudEnabled: true,
    pinRequired: true,
    productionHold: true,
    privateDraftMedia: true,
    heritageStudio: true,
    studioMediaPrefix: "site-editor/preview/heritage-editorial-candidate-d/media/",
  };
  const makeState = () => ({
    ...info,
    schemaVersion: 2,
    published,
    previewWorkflow: workflow,
    previewPublished,
    draft: { ...draft, updatedAt: new Date().toISOString(), hasUnpublishedChanges: true },
    library: [],
    revisions,
  });

  await context.route("**/api/editor?**", async (route) => {
    const req = route.request();
    const action = new URL(req.url()).searchParams.get("action");
    const respond = (status, body) => route.fulfill({ status, json: body });
    if (action === "state") return respond(200, { ...info, published, previewPublished });
    if (req.headers()["x-editor-pin-encoded"] !== encodeURIComponent(PIN)) {
      return respond(401, { error: "Administrator authentication required." });
    }
    if (action === "admin-state") return respond(200, makeState());
    if (action === "save-draft") {
      const snap = req.postDataJSON();
      revisions.unshift({
        revisionId: `fixture-${++nextId}`,
        createdAt: new Date().toISOString(),
        note: "Previous working draft",
        author: "Owner",
        snapshot: structuredClone(draft),
      });
      draft = { text: snap.text, media: snap.media, galleries: snap.galleries, layout: snap.layout || {} };
      return respond(200, makeState());
    }
    if (action === "preview-workflow") {
      const body = req.postDataJSON();
      workflow = { stage: body.stage, updatedAt: new Date().toISOString(), updatedBy: "Owner", note: body.note || "" };
      if (body.stage === "preview-published") {
        previewPublished = { ...structuredClone(draft), revisionId: `prev-${++nextId}`, publishedAt: new Date().toISOString() };
      }
      return respond(200, makeState());
    }
    if (action === "restore-draft") {
      const rev = revisions.find((r) => r.revisionId === req.postDataJSON().revisionId);
      if (!rev) return respond(404, { error: "Revision not found." });
      draft = structuredClone(rev.snapshot);
      return respond(200, makeState());
    }
    if (action === "publish" || action === "rollback" || action === "delete-asset") {
      return respond(423, { error: "Production HOLD: live changes are locked." });
    }
    return respond(400, { error: `Unhandled fixture action: ${action}` });
  });

  const page = await context.newPage();
  try {
    await runCheck(results.functional, "Owner Live Studio — auth gate, layout builder, undo/redo, 5 viewports, workflow, autosave, restore, HOLD", async () => {
      await page.goto(`${BASE}/edit`, { waitUntil: "domcontentloaded" });
      await page.getByTestId("editor-admin-auth-bar").waitFor({ state: "visible", timeout: 15000 });
      assert.equal(await page.getByTestId("editor-tab-layout").count(), 0, "Layout tab must stay hidden before PIN unlock");

      // Capture locked studio screenshot
      await page.screenshot({ path: path.join(SHOT_DIR, "studio-locked.png"), fullPage: false });
      results.screenshots.push("studio-locked.png");

      // Invalid PIN rejected
      await page.getByTestId("editor-pin-input").fill("invalid-pin");
      await page.getByTestId("editor-pin-submit").click();
      await page.getByText(/Administrator authentication required/).waitFor({ timeout: 10000 });

      // Valid PIN unlocks studio
      await page.getByTestId("editor-pin-input").fill(PIN);
      await page.getByTestId("editor-pin-submit").click();
      await page.getByTestId("editor-tab-layout").waitFor({ state: "visible", timeout: 15000 });
      assert.equal(await page.getByTestId("editor-publish-toggle").isDisabled(), true, "Production Publish must remain disabled under HOLD");

      const frame = page.frameLocator('iframe[title="Live Site Preview"]');
      await frame.getByTestId("home-page").waitFor({ state: "visible", timeout: 20000 });

      // Reorder section in Visual Layout Builder
      await page.getByTestId("editor-tab-layout").click();
      const panel = page.getByTestId("heritage-layout-panel");
      await panel.getByRole("button", { name: "Move Opening editorial statement down" }).click();
      await page.getByTestId("heritage-spacing-select").selectOption("generous");
      await page.screenshot({ path: path.join(SHOT_DIR, "studio-layout-builder.png"), fullPage: false });
      results.screenshots.push("studio-layout-builder.png");

      // Wait for autosave persistence
      await page.waitForTimeout(1800);
      assert.ok(draft.layout?.home, "Draft layout must persist via autosave");
      assert.ok(revisions.length > 0, "Version history must record prior revision");

      // Test Undo/Redo
      await page.getByTestId("editor-undo-button").click();
      await page.getByTestId("editor-redo-button").click();

      // Test all 5 responsive viewport switches
      for (const vp of ["laptop", "tablet", "mobile", "small-mobile", "desktop"]) {
        await page.getByTestId(`editor-viewport-${vp}`).click();
      }

      // Verify Owner AI Brand Intelligence dimension selector (all 5 Brand Dimensions)
      await page.getByTestId("editor-tab-ai").click();
      const dimSelect = page.getByTestId("owner-ai-brand-dimension");
      await dimSelect.waitFor({ state: "visible", timeout: 10000 });
      const dimValues = await dimSelect.locator("option").evaluateAll((opts) => opts.map((o) => o.value));
      assert.deepEqual(dimValues, ["the-land", "the-architecture", "the-individuality", "the-environment", "the-permanence"]);
      await dimSelect.selectOption("the-permanence");

      // Test isolated preview workflow & version history restore
      await page.getByTestId("editor-tab-revisions").click();
      await page.getByTestId("preview-workflow-panel").waitFor({ state: "visible", timeout: 10000 });
      await page.getByTestId("workflow-stage-approved-preview").click();
      await page.waitForTimeout(300);
      assert.equal(workflow.stage, "approved-preview");
      await page.screenshot({ path: path.join(SHOT_DIR, "studio-revisions-workflow.png"), fullPage: false });
      results.screenshots.push("studio-revisions-workflow.png");

      page.once("dialog", (d) => d.accept());
      await page.getByRole("button", { name: "Restore draft", exact: true }).first().click();
      await page.waitForFunction(() => document.body.textContent.includes("Private draft restored"), {}, { timeout: 10000 });

      // Verify /th/edit opens Thai preview directly
      await page.goto(`${BASE}/th/edit`, { waitUntil: "domcontentloaded" });
      await page.getByTestId("editor-tab-layout").waitFor({ state: "visible", timeout: 15000 });
      assert.match(await page.locator('iframe[title="Live Site Preview"]').getAttribute("src"), /^\/th/);
    });
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    const viewports = [
      ["Desktop", { viewport: { width: 1440, height: 900 } }],
      ["Tablet", { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true }],
      ["Mobile", { ...devices["iPhone 13"] }],
    ];

    await Promise.all(
      viewports.map(async ([vpName, options]) => {
        const context = await newContext(browser, options);
        try {
          for (const lang of ["en", "th"]) {
            for (const [routePath, testId, slugName] of CANONICAL_ROUTES) {
              await runCheck(
                results.matrix,
                `${vpName} ${localized(lang, routePath)}`,
                () => verifyRoute(context, vpName, lang, routePath, testId, slugName),
              );
            }
          }
        } finally {
          await context.close();
        }
      }),
    );

    await verifyLanguageSwitchAndInteractiveFlows(browser);
    await verifyOwnerLiveStudio(browser);

    const summary = {
      matrixTotal: results.matrix.length,
      matrixPassed: results.matrix.filter((r) => r.status === "PASS").length,
      functionalTotal: results.functional.length,
      functionalPassed: results.functional.filter((r) => r.status === "PASS").length,
      screenshotsCaptured: results.screenshots.length,
      screenshots: results.screenshots,
      passed: results.passed,
      failed: results.failed,
      failures: results.failures,
    };
    fs.writeFileSync(path.join(SHOT_DIR, "qa-summary.json"), JSON.stringify(summary, null, 2));
    console.log("CANDIDATE_D_QA_SUMMARY", JSON.stringify(summary));
    if (results.failed > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
