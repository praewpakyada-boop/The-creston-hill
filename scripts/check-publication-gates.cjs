#!/usr/bin/env node
// Fail-closed pre-launch repository check. This is an asset/file-name audit,
// not a substitute for content, image-pixel, CAD/GIS or browser verification.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const assets = path.join(root, "frontend", "public", "assets");
const gateFile = path.join(root, "frontend", "src", "data", "publication.js");
const publicHtml = fs.readFileSync(path.join(root, "frontend", "public", "index.html"), "utf8");
let errors = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(p) : [p];
  });
}
for (const file of walk(assets)) {
  // Public assets must never include residential floor plan files.
  if (/floor[-_ ]?plans?|residential[-_ ]?plans?|unit[-_ ]?plans?/i.test(path.basename(file))) {
    errors.push("Possible public residential floor plan: " + path.relative(root, file));
  }
}
for (const pattern of [/57\s+land\s+plots/i, /approximately\s+200\s+rai/i, /555\s+Moo\s+3/i, /"telephone"\s*:/i]) {
  if (pattern.test(publicHtml)) errors.push("Unverified public HTML/SEO claim matches " + pattern);
}
const config = fs.readFileSync(gateFile, "utf8");
for (const name of [
  "canonicalLogoSvgApproved",
  "cadastralGeometryApproved",
  "romanCollectionMappingApproved",
  "immersiveMediaVerified",
  "visitorEntranceApproved",
  "developerLegalNameApproved",
  "officialContactApproved",
  "enquiryBackendVerified",
  "ivoryBandApproved",
]) {
  if (!new RegExp("\\b" + name + "\\s*:\\s*false\\b").test(config)) {
    errors.push("Missing/activated pending approval gate without review: " + name);
  }
}

// 3D/360° registry: while the immersiveMediaVerified gate is closed, no entry may be marked
// approved or publishable, and every entry must stay unattached to a collection.
async function checkExperiences() {
  // Imported as source text: the frontend package is not "type": "module".
  const code = fs.readFileSync(path.join(root, "frontend", "src", "data", "experiences.js"), "utf8");
  const reg = await import("data:text/javascript," + encodeURIComponent(code));
  const gateOpen = /\bimmersiveMediaVerified\s*:\s*true\b/.test(config);
  for (const e of reg.EXPERIENCE_3D) {
    if (!gateOpen && (e.verificationStatus === "APPROVED" || e.publicationPermission === true || e.mediaReference)) {
      errors.push(`3D experience ${e.id} is marked approved or has media while immersiveMediaVerified is closed`);
    }
    if (gateOpen && e.publicationPermission === true && reg.experienceProblems(e, true).length) {
      errors.push(`3D experience ${e.id} is publishable but incomplete: ${reg.experienceProblems(e, true).join(", ")}`);
    }
  }
}

checkExperiences().then(() => {
  if (errors.length) {
    for (const error of errors) console.error("FAIL:", error);
    process.exit(1);
  }
  console.log("PASS: no obvious public floor-plan filenames; pending approval gates remain closed; no unverified 3D experience is active.");
});
