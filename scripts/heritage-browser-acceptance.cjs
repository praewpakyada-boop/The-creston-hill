/**
 * Local-only acceptance: real React build, real Express site gate, external services
 * deliberately blocked. Owner CMS transport uses an in-memory fixture; no production
 * credentials or remote writes. API security/auth/private storage are covered by CI suites.
 */
const { chromium, devices } = require("playwright");
const assert = require("node:assert/strict");
const BASE = "http://127.0.0.1:4173";
const PASS = process.env.HERITAGE_FIXTURE_PASSWORD;
const PIN = "heritage-test-fixture-only-not-real-pin";
assert.ok(PASS, "Missing ephemeral test password");
const canonical = [
  ["/", "home-page"], ["/estate", "estate-page"], ["/legacy", "legacy-page"],
  ["/masterplan", "land-page"], ["/collections", "collections-page"],
  ["/collections/architectural-language", "architectural-language-page"],
  ...["i","ii","iii","iv"].map(n => ["/collections/creston-"+n, "residence-detail-creston-"+n]),
  ["/experiences", "experience-page"], ["/lifestyles", "lifestyles-page"],
  ["/location", "location-page"], ["/journal", "journal-page"],
  ...["the-quiet-dialogue-american-contemporary-khao-yai","land-first-choosing-a-legacy-plot","days-set-by-the-valleys-light"].map(slug => ["/journal/"+slug, "journal-article-page"]),
  ["/enquiry", "enquiry-page"], ["/studio", "creative-studio-page"],
  ["/privacy", "privacy-page"], ["/terms", "terms-page"],
];
const aliases = [
  ["/home","/","home-page"], ["/immersive","/","home-page"],
  ["/collections/land","/masterplan","land-page"], ["/architectural-language","/collections/architectural-language","architectural-language-page"],
  ["/enquire","/enquire","enquiry-page"], ["/developments","/collections","collections-page"],
  ["/partnered-developments","/collections","collections-page"], ["/residences","/collections","collections-page"],
  ["/amenities","/lifestyles","lifestyles-page"], ["/experience","/experiences","experience-page"],
  ["/contact","/enquiry","enquiry-page"], ["/residences/creston-i","/collections/creston-i","residence-detail-creston-i"],
  ["/design/example","/","home-page"],
];
const localized = (lang, path) => lang === "th" ? "/th" + (path === "/" ? "" : path) : path;
const failures = [];
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log("PASS", name); }
  catch (error) { failures.push(name); console.error("FAIL", name, String(error.message).slice(0,500)); }
}
async function newContext(browser, options) {
  const context = await browser.newContext({ ...options, reducedMotion: "reduce" });
  // No cross-origin services, real enquiries, AI or private Blob calls.
  await context.route("**/*", route => {
    const u = new URL(route.request().url());
    // These two scripts are served by Vercel's edge, not Express. Prevent the
    // SPA fallback HTML from being parsed as JavaScript in this local-only run.
    if (u.origin === BASE && ["/_vercel/insights/script.js", "/_vercel/speed-insights/script.js"].includes(u.pathname)) {
      return route.fulfill({status:200,contentType:"application/javascript",body:"/* local analytics disabled */"});
    }
    return u.origin === BASE ? route.continue() : route.abort();
  });
  const locked = await context.request.get(BASE+"/api/site-gate/status");
  assert.equal((await locked.json()).unlocked, false);
  const invalid = await context.request.post(BASE+"/api/site-gate/unlock",{data:{password:"invalid-test-password",lang:"en"}});
  assert.equal(invalid.status(),401);
  const unlock = await context.request.post(BASE+"/api/site-gate/unlock",{data:{password:PASS,lang:"en"}});
  assert.equal(unlock.status(),200);
  assert.equal((await (await context.request.get(BASE+"/api/site-gate/status")).json()).unlocked,true);
  return context;
}
async function verifyRoute(context, lang, path, testid, expectedPath = path) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.stack || e.message));
  try {
    const response = await page.goto(BASE+localized(lang,path),{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response.status(),200);
    await page.getByTestId(testid).waitFor({state:"visible",timeout:18000});
    await page.locator('html[lang="'+lang+'"]').waitFor({state:"attached",timeout:10000});
    assert.equal(new URL(page.url()).pathname.replace(/\/$/,"") || "/", localized(lang,expectedPath).replace(/\/$/,"") || "/");
    const info = await page.evaluate(() => ({
      title: document.title,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth+2,
      excluded: [...document.querySelectorAll("img[src],video[src],source[src]")].filter(el=>/ARCH[-_\s]*0*(4|8)(?!\d)/i.test(el.getAttribute("src")||"")).length,
    }));
    assert.ok(info.title);
    assert.equal(info.horizontalOverflow,false,"Horizontal overflow");
    assert.equal(info.excluded,0,"Excluded media identifier in rendered page");
    assert.deepEqual(errors,[]);
    if(path==="/masterplan") {
      const plan=page.locator("#parcel-plan");
      await plan.getByRole("button",{name:lang==="th"?"โซน A":"Zone A",exact:true}).click();
      await plan.getByRole("button",{name:"A1",exact:true}).click();
      assert.equal(await plan.getByRole("button",{name:"A1",exact:true}).getAttribute("aria-pressed"),"true");
      assert.equal(await plan.locator('a[href*="interest=land"]').count(),1);
    }
  } finally { await page.close(); }
}
const empty = () => ({text:{en:{},th:{}},media:{},galleries:{},layout:{}});
async function ownerFixture(context) {
  let draft=empty(), revisions=[], nextId=0;
  const published={...empty(),revisionId:"fixture-baseline",publishedAt:"2026-12-24T00:00:00Z"};
  const info={cloudEnabled:true,pinRequired:true,productionHold:true,privateDraftMedia:true,studioMediaPrefix:"site-editor/preview/heritage-editorial-20261224/media/"};
  const state=()=>({...info,schemaVersion:2,published,draft:{...draft,updatedAt:new Date().toISOString(),hasUnpublishedChanges:true},library:[],revisions});
  await context.route("**/api/editor?**",async route=>{
    const request=route.request(), action=new URL(request.url()).searchParams.get("action");
    const respond=(status,body)=>route.fulfill({status,json:body});
    if(action==="state")return respond(200,{...info,published});
    if(request.headers()["x-editor-pin-encoded"]!==encodeURIComponent(PIN))return respond(401,{error:"Fixture authentication required"});
    if(action==="admin-state")return respond(200,state());
    if(action==="save-draft"){
      const snap=request.postDataJSON();
      revisions.unshift({revisionId:"fixture-"+(++nextId),createdAt:new Date().toISOString(),note:"Previous working draft",snapshot:structuredClone(draft)});
      draft=structuredClone(snap);return respond(200,state());
    }
    if(action==="restore-draft"){
      const rev=revisions.find(r=>r.revisionId===request.postDataJSON().revisionId);
      if(!rev)return respond(404,{error:"Revision not found"});
      draft=structuredClone(rev.snapshot);return respond(200,state());
    }
    if(action==="publish"||action==="rollback")return respond(423,{error:"Preview HOLD"});
    return respond(400,{error:"Fixture does not implement this remote operation"});
  });
  return {getDraft:()=>draft,getRevisions:()=>revisions};
}
async function ownerCheck(browser) {
  const context=await newContext(browser,{viewport:{width:1440,height:900}});
  const fixture=await ownerFixture(context);
  const page=await context.newPage();
  try {
    await page.goto(BASE+"/th/edit",{waitUntil:"domcontentloaded"});
    await page.getByTestId("editor-admin-auth-bar").waitFor({state:"visible",timeout:15000});
    assert.equal(await page.getByTestId("editor-tab-layout").count(),0);
    await page.getByTestId("editor-pin-input").fill("wrong-fixture-pin");
    await page.getByTestId("editor-pin-submit").click();
    await page.getByText(/Fixture authentication required/).waitFor();
    await page.getByTestId("editor-pin-input").fill(PIN);
    await page.getByTestId("editor-pin-submit").click();
    await page.getByTestId("editor-tab-layout").waitFor({state:"visible",timeout:15000});
    assert.equal(await page.getByTestId("editor-publish-toggle").isDisabled(),true);
    await page.getByTestId("editor-page-select").selectOption("home");
    const frame=page.frameLocator('iframe[title="Live Site Preview"]');
    await frame.getByTestId("home-page").waitFor({state:"visible",timeout:20000});
    assert.match(await page.locator('iframe[title="Live Site Preview"]').getAttribute("src"),/^\/th/);
    await page.getByTestId("editor-tab-layout").click();
    const panel=page.getByTestId("heritage-layout-panel");
    await panel.getByRole("button",{name:"Move Opening editorial statement down"}).click();
    await page.waitForFunction(()=>document.querySelector('[data-testid="heritage-layout-panel"] li')?.textContent.includes("The land"),{},{timeout:10000});
    await page.waitForFunction(()=>document.querySelector('iframe[title="Live Site Preview"]')?.contentDocument?.querySelector('[data-testid="home-intro"]')?.compareDocumentPosition(document.querySelector('iframe[title="Live Site Preview"]').contentDocument.querySelector('[data-testid="home-quote-section"]')) & 4);
    await page.waitForFunction(()=>document.body.textContent.includes("Auto-Save Live"));
    await page.waitForTimeout(1800);
    assert.equal(fixture.getDraft().layout.home[0],"home-intro");
    assert.ok(fixture.getRevisions().length>0);
    await page.getByTitle("Tablet viewport (768px)").click();
    await page.getByTitle("Mobile viewport (390px)").click();
    await page.getByTitle("Desktop viewport (100%)").click();
    await page.getByTestId("editor-tab-revisions").click();
    page.once("dialog",dialog=>dialog.accept());
    await page.getByRole("button",{name:"Restore draft",exact:true}).first().click();
    await page.waitForFunction(()=>document.body.textContent.includes("Private draft restored"));
    assert.deepEqual(fixture.getDraft().layout,{});
  } finally { await context.close(); }
}
(async()=>{
  const browser=await chromium.launch();
  try {
    await Promise.all([
      ["Desktop",{viewport:{width:1440,height:900}}],
      ["Tablet",{viewport:{width:768,height:1024},isMobile:true,hasTouch:true}],
      ["Mobile",{...devices["iPhone 13"]}],
    ].map(async([name,options])=>{
      const context=await newContext(browser,options);
      try{
        for(const lang of ["en","th"]) {
          for(const [path,id] of canonical)await check(name+" "+localized(lang,path),()=>verifyRoute(context,lang,path,id));
          if(name==="Desktop"){
            for(const [path,target,id] of aliases)await check(name+" alias "+localized(lang,path),()=>verifyRoute(context,lang,path,id,target));
            await check(name+" 404 "+lang,()=>verifyRoute(context,lang,"/__heritage-test-not-found","not-found-page"));
          }
        }
      } finally {await context.close();}
    }));
    await check("Owner Studio — fixture auth, Thai preview, reorder, autosave, viewport, draft restore, hold",()=>ownerCheck(browser));
    console.log("HERITAGE_BROWSER_SUMMARY",JSON.stringify({passed,failed:failures.length,failures,remoteServices:"blocked",ownerTransport:"in-memory fixture"}));
    if(failures.length)process.exitCode=1;
  }finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
