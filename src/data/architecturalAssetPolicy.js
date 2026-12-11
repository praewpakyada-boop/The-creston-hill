/** Owner-approved asset identifiers. Filenames must be supplied, never inferred. */
export const RETAINED_ARCHITECTURAL_IDS = Object.freeze(['ARCH-001','ARCH-002','ARCH-003','ARCH-005','ARCH-006','ARCH-007','ARCH-009','ARCH-010','ARCH-011']);
export const EXCLUDED_ARCHITECTURAL_IDS = Object.freeze(['ARCH-004','ARCH-008']);
export function containsExcludedArchitecture(value) {
  if (typeof value === 'string') {
    let decoded = value;
    try { decoded = decodeURIComponent(value); } catch { /* Inspect literal strings too. */ }
    return /(?:^|[^a-z0-9])ARCH[-_ ]?0*(?:4|8)(?![0-9])/i.test(decoded);
  }
  if (Array.isArray(value)) return value.some(containsExcludedArchitecture);
  if (value && typeof value === 'object') return Object.entries(value).some(([key, item]) => containsExcludedArchitecture(key) || containsExcludedArchitecture(item));
  return false;
}
