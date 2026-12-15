import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSlideCounter, nextSlideIndex, prevSlideIndex, wrapIndex } from './lightbox';

test('wrapIndex handles empty arrays, negative indices, and overflow cleanly', () => {
  assert.equal(wrapIndex(0, 0), -1);
  assert.equal(wrapIndex(0, -3), -1);
  assert.equal(wrapIndex(0, 4), 0);
  assert.equal(wrapIndex(4, 4), 0);
  assert.equal(wrapIndex(-1, 4), 3);
  assert.equal(wrapIndex(-5, 4), 3);
});

test('nextSlideIndex and prevSlideIndex cycle smoothly across gallery boundaries', () => {
  assert.equal(nextSlideIndex(0, 4), 1);
  assert.equal(nextSlideIndex(3, 4), 0);
  assert.equal(prevSlideIndex(0, 4), 3);
  assert.equal(prevSlideIndex(2, 4), 1);
  assert.equal(nextSlideIndex(0, 1), 0);
  assert.equal(prevSlideIndex(0, 1), 0);
  assert.equal(nextSlideIndex(0, 0), -1);
});

test('formatSlideCounter zero-pads current and total slide counts', () => {
  assert.equal(formatSlideCounter(0, 4), '01 / 04');
  assert.equal(formatSlideCounter(3, 4), '04 / 04');
  assert.equal(formatSlideCounter(9, 12), '10 / 12');
  assert.equal(formatSlideCounter(-1, 0), '00 / 00');
});
