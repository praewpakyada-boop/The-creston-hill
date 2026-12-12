import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PUBLICATION_GATES } from './publication.js';
import { EXPERIENCE_3D, isActiveExperience } from './experiences.js';
import { IMG, RESIDENCES } from './estate.js';
import SIZES from './assetSizes.json' with { type: 'json' };

test('publication gates match the approved baseline; enquiry backend stays unverified until D4 validation', () => {
  assert.equal(PUBLICATION_GATES.canonicalLogoSvgApproved, true);
  assert.equal(PUBLICATION_GATES.cadastralGeometryApproved, true);
  assert.equal(PUBLICATION_GATES.developerLegalNameApproved, true);
  assert.equal(PUBLICATION_GATES.officialContactApproved, true);
  // Accurate today: production has no enquiry storage configured. Flip only after the
  // owner-approved D4 enquiry validation on the production configuration.
  assert.equal(PUBLICATION_GATES.enquiryBackendVerified, false);
  assert.equal(PUBLICATION_GATES.productionReleasePending, true);
});

test('no unverified 3D experience is active while gate is closed', () => {
  assert.equal(EXPERIENCE_3D.length, 4);
  for (const entry of EXPERIENCE_3D) {
    assert.equal(entry.collectionReference, null);
    assert.equal(entry.publicationPermission, false);
    assert.equal(isActiveExperience(entry, PUBLICATION_GATES.immersiveMediaVerified), false);
  }
});

// Known gap, tracked by owner decision D10 (image-dimension work deferred to a separate PR,
// because adding it changes the built bundle). The list must shrink, never grow.
const KNOWN_SIZE_GAPS = new Set([
  '/assets/creston-i-lakeside-master.jpg',
  '/assets/creston-i-dusk.jpg',
  '/assets/creston-iv-lakeside-master.jpg',
  '/assets/creston-iv-pool-terrace-master.jpg',
  '/assets/creston-iv-turret.webp',
  '/assets/creston-iv-garden.webp',
  '/assets/creston-iv-pergola.webp',
  '/assets/creston-iv-foyer-real.webp',
  '/assets/creston-iv-staircase.webp',
  '/assets/creston-iv-living-hall.webp',
  '/assets/creston-iv-living-salon.webp',
  '/assets/creston-iv-dining.webp',
  '/assets/creston-iv-kitchen.webp',
]);

test('all estate images and residence assets exist in public/ and assetSizes.json with no floor plans', () => {
  for (const gap of KNOWN_SIZE_GAPS) assert.ok(!(gap in SIZES), `${gap} now has dimensions: remove it from KNOWN_SIZE_GAPS`);
  const pathsToCheck = [
    ...Object.values(IMG),
    ...RESIDENCES.flatMap((r) => [
      r.exterior,
      ...r.renderings,
      ...r.photos.map((p) => p.src),
    ]),
  ];

  for (const assetPath of pathsToCheck) {
    assert.ok(!/floor|plan/i.test(assetPath.replace('masterplan', '')), `Unexpected floor plan path: ${assetPath}`);
    if (!KNOWN_SIZE_GAPS.has(assetPath)) assert.ok(assetPath in SIZES, `Missing ${assetPath} in assetSizes.json`);
    assert.ok(fs.existsSync(path.join(process.cwd(), 'public', assetPath)), `Missing file public${assetPath}`);
  }
});
