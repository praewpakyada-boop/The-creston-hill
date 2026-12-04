export interface MasterplanHotspot {
  id: string;
  zoneKey: string | null;
  /** Horizontal position as a percentage (0–100) of the masterplan graphic width */
  x: number;
  /** Vertical position as a percentage (0–100) of the masterplan graphic height */
  y: number;
  /** Whether to render a direct interactive marker pin on the graphic */
  showPin: boolean;
  /** Optional internal route for contextual exploration */
  to?: string;
}

export interface PopoverPlacement {
  vertical: "above" | "below";
  horizontal: "start" | "center" | "end";
}

/**
 * Curated interactive sections mapped directly to coordinates on `/assets/masterplan.webp`
 * (1160 × 825 architectural archive masterplan).
 *
 * Nine well-spaced pins appear on the plan (>= 11% apart) so the drawing remains uncluttered
 * across desktop and mobile, while Zone E-2 resolves cleanly when selected from the zone index.
 */
export const MASTERPLAN_HOTSPOTS: readonly MasterplanHotspot[] = [
  {
    id: "a",
    zoneKey: "a",
    x: 58,
    y: 57,
    showPin: true,
    to: "/collections/creston-i",
  },
  {
    id: "b",
    zoneKey: "b",
    x: 49,
    y: 20,
    showPin: true,
    to: "/collections/creston-ii",
  },
  {
    id: "c",
    zoneKey: "c",
    x: 61,
    y: 41,
    showPin: true,
    to: "/collections/creston-iii",
  },
  {
    id: "d",
    zoneKey: "d",
    x: 70,
    y: 65,
    showPin: true,
    to: "/collections/creston-iv",
  },
  {
    id: "e1",
    zoneKey: "e1",
    x: 45.5,
    y: 52,
    showPin: true,
    to: "/collections",
  },
  {
    id: "e2",
    zoneKey: "e2",
    x: 41.5,
    y: 50,
    showPin: false,
    to: "/collections",
  },
  {
    id: "f",
    zoneKey: "f",
    x: 35,
    y: 57,
    showPin: true,
    to: "/collections/land",
  },
  {
    id: "g",
    zoneKey: "g",
    x: 37,
    y: 28,
    showPin: true,
    to: "/collections/land",
  },
  {
    id: "parks",
    zoneKey: null,
    x: 51,
    y: 36,
    showPin: true,
    to: "/lifestyles",
  },
  {
    id: "lagoon",
    zoneKey: null,
    x: 51,
    y: 69,
    showPin: true,
    to: "/legacy",
  },
] as const;

export const VISIBLE_MASTERPLAN_PINS: readonly MasterplanHotspot[] =
  MASTERPLAN_HOTSPOTS.filter((h) => h.showPin);

/**
 * Resolves the currently displayed hotspot, prioritizing an active hover preview
 * while falling back to a click-pinned selection.
 */
export function resolveActiveHotspot(
  hoveredId: string | null,
  pinnedId: string | null,
  hotspots: readonly MasterplanHotspot[] = MASTERPLAN_HOTSPOTS,
): MasterplanHotspot | null {
  const id = hoveredId ?? pinnedId;
  if (!id) return null;
  return hotspots.find((h) => h.id === id) ?? null;
}

/**
 * Computes a smart popover anchor direction so floating tooltips never clip
 * outside the edges of the masterplan graphic container.
 */
export function computePopoverPlacement(x: number, y: number): PopoverPlacement {
  const vertical: PopoverPlacement["vertical"] = y < 44 ? "below" : "above";
  let horizontal: PopoverPlacement["horizontal"] = "center";
  if (x < 38) {
    horizontal = "start";
  } else if (x > 64) {
    horizontal = "end";
  }
  return { vertical, horizontal };
}

/**
 * Computes the clamped screen-percentage position (0–100) for a hotspot's tooltip anchor
 * inside the outer viewport frame when zoomed/panned, keeping it visible inside the frame.
 */
export function clampPercent(value: number, min = 8, max = 92): number {
  return Math.min(max, Math.max(min, value));
}
