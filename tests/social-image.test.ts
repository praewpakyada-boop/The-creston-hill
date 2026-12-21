import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { deploymentSocialImage } from '../scripts/social-image.ts';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('build-time OG, Twitter and structured-data images use the deployment asset', () => {
  const rendered = deploymentSocialImage(html, 'preview.example.invalid');
  assert.equal((rendered.match(/https:\/\/preview\.example\.invalid\/og-image\.jpg/g) || []).length, 3);
  assert.doesNotMatch(rendered, /https:\/\/www\.crestonhill\.com\/og-image\.jpg/);
  assert.match(rendered, /rel="canonical" href="https:\/\/www\.crestonhill\.com\/"/);
  assert.match(rendered, /property="og:url" content="https:\/\/www\.crestonhill\.com\/"/);
  assert(fs.existsSync(new URL('../public/og-image.jpg', import.meta.url)));
});
test('local builds without a deployment host keep canonical metadata', () => {
  assert.equal(deploymentSocialImage(html), html);
});
