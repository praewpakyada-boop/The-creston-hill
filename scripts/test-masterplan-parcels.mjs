import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../frontend/src/data/parcelPlan.js", import.meta.url), "utf8");
const { PARCEL_ZONES } = await import("data:text/javascript," + encodeURIComponent(source));
const expected = { a: 8, b: 5, c: 5, d: 7, e1: 6, e2: 4, f: 7, g: 15 };
assert.deepEqual(Object.keys(Object.fromEntries(PARCEL_ZONES.map(z => [z.key, z.plots.length]))).sort(), Object.keys(expected).sort());
const plots = PARCEL_ZONES.flatMap(z => {
  assert.equal(z.plots.length, expected[z.key], z.key);
  return z.plots;
});
assert.equal(plots.length, 57);
assert.equal(new Set(plots.map(p => p.id)).size, plots.length);
for (const p of plots) {
  assert.ok(p.x >= 420 && p.x <= 1536 && p.y >= 35 && p.y <= 1225, p.id);
}
console.log("PASS: 57 unique illustrative plot labels across 8 zones.");
