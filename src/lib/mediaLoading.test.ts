import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getImageLoadingAttrs,
  getVideoLoadingState,
  shouldMountZoneOverlay,
} from './mediaLoading';

test('getImageLoadingAttrs uses lazy loading below the fold and eager high priority for LCP heroes', () => {
  const standard = getImageLoadingAttrs();
  assert.deepEqual(standard, {
    loading: 'lazy',
    decoding: 'async',
  });

  const hero = getImageLoadingAttrs({ priority: true });
  assert.deepEqual(hero, {
    decoding: 'async',
    fetchPriority: 'high',
  });
});

test('getVideoLoadingState defers video bytes until activated and respects reduced motion', () => {
  assert.deepEqual(
    getVideoLoadingState({ hasVideo: true, reducedMotion: false, shouldLoad: false }),
    { attachSource: false, preload: 'none' },
  );

  assert.deepEqual(
    getVideoLoadingState({ hasVideo: true, reducedMotion: true, shouldLoad: true }),
    { attachSource: false, preload: 'none' },
  );

  assert.deepEqual(
    getVideoLoadingState({ hasVideo: false, reducedMotion: false, shouldLoad: true }),
    { attachSource: false, preload: 'none' },
  );

  assert.deepEqual(
    getVideoLoadingState({ hasVideo: true, reducedMotion: false, shouldLoad: true }),
    { attachSource: true, preload: 'metadata' },
  );
});

test('shouldMountZoneOverlay defers hidden zone PNG overlays until interacted with', () => {
  const loaded = new Set<string>(['a']);
  assert.equal(shouldMountZoneOverlay(null, loaded, 'a'), true);
  assert.equal(shouldMountZoneOverlay(null, loaded, 'b'), false);
  assert.equal(shouldMountZoneOverlay('b', loaded, 'b'), true);
});
