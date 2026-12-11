#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function main() {
  const root = process.cwd();
  const problems = [];

  // 1. Check index.html has an explicit robots meta tag
  const indexHtmlPath = path.join(root, 'index.html');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  if (!/<meta\s+name=["']robots["']\s+content=["'](index,\s*follow|noindex,\s*nofollow)["']/i.test(indexHtml)) {
    problems.push('index.html is missing a valid <meta name="robots" ... /> tag');
  }

  // 2. Check no public floor-plan filenames exist in public/
  const publicDir = path.join(root, 'public');
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(publicDir, full).replace(/\\/g, '/');
      if (entry.isDirectory()) {
        walk(full);
      } else if (/floor[-_ ]?plan/i.test(entry.name)) {
        problems.push(`Restricted floor-plan filename in public/: ${rel}`);
      }
    }
  };
  walk(publicDir);

  // 3. Check no unverified 3D/360 experience is active
  const pubUrl = pathToFileURL(path.join(root, 'src/data/publication.js')).href;
  const { PUBLICATION_GATES } = await import(pubUrl);
  const expUrl = pathToFileURL(path.join(root, 'src/data/experiences.js')).href;
  const { EXPERIENCE_3D, isActiveExperience } = await import(expUrl);
  for (const entry of EXPERIENCE_3D) {
    if (isActiveExperience(entry, Boolean(PUBLICATION_GATES.immersiveMediaVerified))) {
      problems.push(`Unverified 3D experience ${entry.id} is active`);
    }
  }

  const { containsExcludedArchitecture } = await import(pathToFileURL(path.join(root, 'src/data/architecturalAssetPolicy.js')).href);
  const slots = fs.readFileSync(path.join(root, 'src/data/mediaSlots.js'), 'utf8');
  if (containsExcludedArchitecture(slots)) problems.push('Excluded architectural ID in active media registry');

  if (problems.length > 0) {
    console.error('FAIL: publication checks failed:\n' + problems.map((p) => `  - ${p}`).join('\n'));
    process.exit(1);
  }

  console.log('PASS: latest release publication checks passed; zero public floor-plan filenames; no unverified 3D experience is active.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
