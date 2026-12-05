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

test('resolves Vite image pipeline WebP srcset, intrinsic dimensions, and blurred LQIP', () => {
  const res = resolveOptimizedImage(
    '/assets/creston-i-exterior.jpg',
    { w: 1024, h: 576 },
    { provider: '', base: '' },
    {
      w: 1024,
      h: 576,
      webpSrc: '/_opt/assets/creston-i-exterior-1024w-a1b2c3d4.webp',
      webpSrcSet:
        '/_opt/assets/creston-i-exterior-480w-a1b2c3d4.webp 480w, /_opt/assets/creston-i-exterior-960w-a1b2c3d4.webp 960w, /_opt/assets/creston-i-exterior-1024w-a1b2c3d4.webp 1024w',
      lqip: 'data:image/webp;base64,UklGRkAAAABXRUJQVlA4WAoAAAAQAAAAGAAADwAAQUxQSAIAAAAB',
    },
  );
  assert.equal(res.src, '/assets/creston-i-exterior.jpg');
  assert.equal(res.webpSrc, '/_opt/assets/creston-i-exterior-1024w-a1b2c3d4.webp');
  assert.ok(res.webpSrcSet?.includes('480w'));
  assert.ok(res.webpSrcSet?.includes('960w'));
  assert.ok(res.webpSrcSet?.includes('1024w'));
  assert.ok(res.lqip?.startsWith('data:image/webp;base64,'));
  assert.equal(res.w, 1024);
  assert.equal(res.h, 576);
});

