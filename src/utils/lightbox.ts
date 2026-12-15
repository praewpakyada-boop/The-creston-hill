export function wrapIndex(index: number, length: number): number {
  if (!Number.isFinite(length) || length <= 0) return -1;
  const normalized = Math.trunc(Number.isFinite(index) ? index : 0);
  return ((normalized % length) + length) % length;
}

export function nextSlideIndex(current: number, length: number): number {
  if (!Number.isFinite(length) || length <= 0) return -1;
  return wrapIndex(current + 1, length);
}

export function prevSlideIndex(current: number, length: number): number {
  if (!Number.isFinite(length) || length <= 0) return -1;
  return wrapIndex(current - 1, length);
}

export function formatSlideCounter(index: number, total: number): string {
  if (total <= 0 || index < 0) return '00 / 00';
  const current = String(wrapIndex(index, total) + 1).padStart(2, '0');
  const count = String(total).padStart(2, '0');
  return `${current} / ${count}`;
}
