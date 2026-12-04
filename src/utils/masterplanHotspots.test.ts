import test from "node:test";
import assert from "node:assert/strict";
import {
  MASTERPLAN_HOTSPOTS,
  VISIBLE_MASTERPLAN_PINS,
  clampPercent,
  computePopoverPlacement,
  resolveActiveHotspot,
} from "./masterplanHotspots";

test("MASTERPLAN_HOTSPOTS defines unique IDs within safe non-edge bounds and covers required areas", () => {
  const ids = MASTERPLAN_HOTSPOTS.map((h) => h.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const h of MASTERPLAN_HOTSPOTS) {
    assert.ok(h.x >= 25 && h.x <= 80, `x out of safe plan bounds for ${h.id}: ${h.x}`);
    assert.ok(h.y >= 15 && h.y <= 80, `y out of safe plan bounds for ${h.id}: ${h.y}`);
  }

  // Required conceptual zones & amenities
  assert.ok(ids.includes("f"), "includes LAND Collection Zone (f)");
  assert.ok(ids.includes("a"), "includes Creston I Residences (a)");
  assert.ok(ids.includes("parks"), "includes Communal Gardens (parks)");
  assert.ok(ids.includes("lagoon"), "includes Central Estate Lagoon (lagoon)");
});

test("VISIBLE_MASTERPLAN_PINS keeps pins well-spaced without crowding", () => {
  assert.equal(VISIBLE_MASTERPLAN_PINS.length, 9);

  for (let i = 0; i < VISIBLE_MASTERPLAN_PINS.length; i += 1) {
    for (let j = i + 1; j < VISIBLE_MASTERPLAN_PINS.length; j += 1) {
      const a = VISIBLE_MASTERPLAN_PINS[i];
      const b = VISIBLE_MASTERPLAN_PINS[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      assert.ok(
        dist >= 10,
        `Pins ${a.id} and ${b.id} are too close (${dist.toFixed(1)}%), risking clutter/mis-taps`,
      );
    }
  }
});

test("resolveActiveHotspot prioritizes hover over pinned and returns null when inactive", () => {
  assert.equal(resolveActiveHotspot(null, null), null);
  assert.equal(resolveActiveHotspot(null, "parks")?.id, "parks");
  assert.equal(resolveActiveHotspot("f", "parks")?.id, "f");
  assert.equal(resolveActiveHotspot("e2", null)?.zoneKey, "e2");
  assert.equal(resolveActiveHotspot("unknown", null), null);
});

test("computePopoverPlacement keeps tooltips inside all edges of the masterplan frame", () => {
  // Upper-left (Zone G) -> opens below, start-aligned
  assert.deepEqual(computePopoverPlacement(37, 28), {
    vertical: "below",
    horizontal: "start",
  });

  // Upper-center (Zone B / Parks) -> opens below, centered
  assert.deepEqual(computePopoverPlacement(51, 36), {
    vertical: "below",
    horizontal: "center",
  });

  // Lower-right (Zone D) -> opens above, end-aligned
  assert.deepEqual(computePopoverPlacement(70, 65), {
    vertical: "above",
    horizontal: "end",
  });

  // Lower-left (Zone F) -> opens above, start-aligned
  assert.deepEqual(computePopoverPlacement(35, 57), {
    vertical: "above",
    horizontal: "start",
  });

  // Lower-center (Zone A / Lagoon) -> opens above, centered
  assert.deepEqual(computePopoverPlacement(58, 57), {
    vertical: "above",
    horizontal: "center",
  });
});

test("clampPercent keeps tooltip anchor coordinates safely within the viewport frame", () => {
  assert.equal(clampPercent(-12), 8);
  assert.equal(clampPercent(115), 92);
  assert.equal(clampPercent(54), 54);
});
