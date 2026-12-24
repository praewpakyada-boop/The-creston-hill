import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCdnImageUrl, resolveOptimizedImage } from './imageOptimizer';

test('falls back to local WebP responsive srcSet when no CDN env is configured', () => {
  const res = resolveOptimizedImage(
    '/assets/hero-estate.webp',
    { w: 1600, h: 900, s: '/assets/hero-estate-760.webp' },
    { provider: '', base: '' },
  );
  assert.equal(res.src, '/assets/hero-estate.webp');
  assert.equal(res.srcSet, '/assets/hero-estate-760.webp 760w, /assets/hero-estate.webp 1600w');
});

test('builds Cloudinary auto-format WebP URLs and responsive srcSet', () => {
  const url = buildCdnImageUrl('/assets/estate-lake.webp', 760, 'cloudinary', 'https://res.cloudinary.com/creston');
  assert.equal(url, 'https://res.cloudinary.com/creston/image/upload/f_auto,q_auto:good,w_760,c_limit/assets/estate-lake.webp');

  const res = resolveOptimizedImage(
    '/assets/estate-lake.webp',
    { w: 1400, h: 900 },
    { provider: 'cloudinary', base: 'https://res.cloudinary.com/creston/' },
  );
  assert.ok(res.src.includes('f_auto,q_auto:good,w_1200'));
  assert.ok(res.srcSet?.includes('480w'));
  assert.ok(res.srcSet?.includes('1400w'));
});

test('builds imgix auto-format WebP URLs and responsive srcSet', () => {
  const url = buildCdnImageUrl('/assets/estate-lake.webp', 1200, 'imgix', 'https://creston.imgix.net');
  assert.equal(url, 'https://creston.imgix.net/assets/estate-lake.webp?auto=format,compress&q=82&w=1200&fit=max');
});


test('private studio media stays same-origin even with an image CDN configured', () => {
  const src = '/api/editor?action=studio-media&pathname=site-editor%2Fpreview%2Flatest-unified-20261224%2Fmedia%2Fphotos%2Ftest.jpg';
  for (const provider of ['cloudinary', 'imgix']) {
    const result = resolveOptimizedImage(src, { w: 1600, h: 900 }, { provider, base: 'https://cdn.example.test' });
    assert.deepEqual(result, { src });
  }
});
