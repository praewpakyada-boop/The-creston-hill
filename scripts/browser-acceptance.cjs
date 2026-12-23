const { webkit, devices } = require("playwright");
const assert = require("node:assert/strict");
const base = "https://the-creston-hill.vercel.app";
const routes = ["/", "/th", "/masterplan", "/th/masterplan", "/collections", "/th/collections", "/enquiry", "/th/enquiry", "/privacy", "/th/privacy"];

(async () => {
  const browser = await webkit.launch();
  let failures = 0;
  try {
    for (const [name, options] of [
      ["desktop", { viewport: { width: 1440, height: 900 } }],
      ["mobile", devices["iPhone 13"]],
    ]) {
      const context = await browser.newContext(options);
      try {
        for (const route of routes) {
          const page = await context.newPage();
          const errors = [];
          page.on("pageerror", error => errors.push(error.message.slice(0, 120)));
          try {
            const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 });
            assert.equal(response?.status(), 200);
            await page.locator("h1").first().waitFor({ state: "visible", timeout: 20000 });
            // Wait for React to set the document language after hydration.
            const lang = route.startsWith("/th") ? "th" : "en";
            await page.locator(`html[lang="${lang}"]`).waitFor({ state: "attached", timeout: 20000 });
            const state = await page.evaluate(() => ({
              lang: document.documentElement.lang,
              overflow: document.documentElement.scrollWidth > innerWidth + 2,
              title: document.title,
            }));
            assert.equal(state.lang, route.startsWith("/th") ? "th" : "en");
            assert.equal(state.overflow, false);
            assert.ok(state.title);
            assert.deepEqual(errors, []);
            console.log("PASS", name, route);
          } catch (error) {
            failures++;
            console.error("FAIL", name, route, String(error.message).slice(0, 250));
          } finally {
            await page.close();
          }
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  if (failures) process.exitCode = 1;
})().catch(error => { console.error(error.message); process.exitCode = 1; });
