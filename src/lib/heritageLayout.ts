/**
 * Heritage Editorial Collection (Candidate D) — Visual Page Builder Schema & Validators.
 *
 * Governs section ordering, permitted visibility toggles, approved editorial spacing,
 * layout variants, and media framing. Hero, navigation, legal, and enquiry controls
 * remain structurally protected and cannot be hidden or removed.
 */

export const HERITAGE_SECTIONS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  home: [
    "home-intro",
    "home-quote-section",
    "home-photograph",
    "home-intro-pillars",
    "home-legacy",
    "home-materiality",
    "home-architectural-references",
  ],
  philosophy: [
    "legacy-intro-title",
    "legacy-dimension-land",
    "legacy-dimension-architecture",
    "legacy-dimension-individuality",
    "legacy-valley-interlude",
    "legacy-dimension-environment",
    "legacy-dimension-permanence",
  ],
  collections: ["collections-land-summary", "collections-arch"],
  "architectural-language": ["arch-lang-materials", "arch-lang-principles"],
  lifestyles: ["lifestyles-moments", "lifestyles-gallery"],
  "creston-i": ["residence-overview", "residence-completed-photography"],
  "creston-ii": ["residence-overview", "residence-completed-photography"],
  "creston-iii": ["residence-overview", "residence-completed-photography"],
  "creston-iv": ["residence-overview", "residence-completed-photography"],
  experiences: [
    "experience-registry",
    "experience-references",
    "experience-walk",
    "experience-panorama",
  ],
});

/** Sections that carry mandatory disclaimers, core navigation or primary content and cannot be hidden. */
export const PROTECTED_SECTIONS: ReadonlySet<string> = new Set([
  "home-intro",
  "home-architectural-references",
  "legacy-intro-title",
  "legacy-dimension-land",
  "collections-arch",
  "residence-overview",
  "arch-lang-principles",
]);

export const APPROVED_SPACING = ["compact", "standard", "generous"] as const;
export type HeritageSpacing = (typeof APPROVED_SPACING)[number];

export const APPROVED_VARIANTS = ["editorial", "monograph", "panoramic"] as const;
export type HeritageVariant = (typeof APPROVED_VARIANTS)[number];

export const APPROVED_MEDIA_ALIGN = ["center", "left", "right"] as const;
export type HeritageMediaAlign = (typeof APPROVED_MEDIA_ALIGN)[number];

export const APPROVED_MEDIA_ASPECT = ["default", "4/3", "16/10", "16/9", "3/4"] as const;
export type HeritageMediaAspect = (typeof APPROVED_MEDIA_ASPECT)[number];

export interface HeritagePageConfig {
  order: string[];
  hidden?: string[];
  spacing?: HeritageSpacing;
  variant?: HeritageVariant;
  mediaAlign?: HeritageMediaAlign;
  mediaAspect?: HeritageMediaAspect;
}

export type HeritageLayoutEntry = string[] | HeritagePageConfig;
export type HeritageLayout = Record<string, HeritageLayoutEntry>;

function isValidOrder(page: string, order: unknown): order is string[] {
  if (!Object.hasOwn(HERITAGE_SECTIONS, page)) return false;
  const expected = HERITAGE_SECTIONS[page];
  return (
    Array.isArray(order) &&
    order.length === expected.length &&
    new Set(order).size === expected.length &&
    order.every((key) => typeof key === "string" && expected.includes(key))
  );
}

function isValidHidden(page: string, hidden: unknown): hidden is string[] {
  if (hidden === undefined) return true;
  if (!Array.isArray(hidden) || !Object.hasOwn(HERITAGE_SECTIONS, page)) return false;
  const expected = HERITAGE_SECTIONS[page];
  if (new Set(hidden).size !== hidden.length) return false;
  // Never allow hiding every section or hiding a protected section.
  if (hidden.length >= expected.length) return false;
  return hidden.every(
    (key) => typeof key === "string" && expected.includes(key) && !PROTECTED_SECTIONS.has(key),
  );
}

export function isHeritageLayout(value: unknown): value is HeritageLayout {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(([page, entry]) => {
    if (!Object.hasOwn(HERITAGE_SECTIONS, page)) return false;
    if (Array.isArray(entry)) {
      return isValidOrder(page, entry);
    }
    if (!entry || typeof entry !== "object") return false;
    const cfg = entry as Record<string, unknown>;
    const allowedKeys = new Set(["order", "hidden", "spacing", "variant", "mediaAlign", "mediaAspect"]);
    if (!Object.keys(cfg).every((k) => allowedKeys.has(k))) return false;
    if (!isValidOrder(page, cfg.order)) return false;
    if (!isValidHidden(page, cfg.hidden)) return false;
    if (cfg.spacing !== undefined && !APPROVED_SPACING.includes(cfg.spacing as HeritageSpacing)) return false;
    if (cfg.variant !== undefined && !APPROVED_VARIANTS.includes(cfg.variant as HeritageVariant)) return false;
    if (cfg.mediaAlign !== undefined && !APPROVED_MEDIA_ALIGN.includes(cfg.mediaAlign as HeritageMediaAlign)) return false;
    if (cfg.mediaAspect !== undefined && !APPROVED_MEDIA_ASPECT.includes(cfg.mediaAspect as HeritageMediaAspect)) return false;
    return true;
  });
}

export function normalizeHeritageLayout(value: unknown): HeritageLayout {
  return isHeritageLayout(value) ? value : {};
}

export function getPageLayoutConfig(page: string, layout: HeritageLayout = {}): HeritagePageConfig {
  const defaultOrder = Object.hasOwn(HERITAGE_SECTIONS, page) ? [...HERITAGE_SECTIONS[page]] : [];
  if (!Object.hasOwn(layout, page) || !Object.hasOwn(HERITAGE_SECTIONS, page)) {
    return {
      order: defaultOrder,
      hidden: [],
      spacing: "standard",
      variant: "editorial",
      mediaAlign: "center",
      mediaAspect: "default",
    };
  }
  const entry = layout[page];
  if (!isHeritageLayout({ [page]: entry })) {
    return {
      order: defaultOrder,
      hidden: [],
      spacing: "standard",
      variant: "editorial",
      mediaAlign: "center",
      mediaAspect: "default",
    };
  }
  if (Array.isArray(entry)) {
    return {
      order: [...entry],
      hidden: [],
      spacing: "standard",
      variant: "editorial",
      mediaAlign: "center",
      mediaAspect: "default",
    };
  }
  return {
    order: [...entry.order],
    hidden: Array.isArray(entry.hidden) ? [...entry.hidden] : [],
    spacing: entry.spacing || "standard",
    variant: entry.variant || "editorial",
    mediaAlign: entry.mediaAlign || "center",
    mediaAspect: entry.mediaAspect || "default",
  };
}

export function sectionOrder(page: string, layout: HeritageLayout = {}): readonly string[] {
  return getPageLayoutConfig(page, layout).order;
}

export function hiddenSections(page: string, layout: HeritageLayout = {}): ReadonlySet<string> {
  return new Set(getPageLayoutConfig(page, layout).hidden || []);
}

/** Reorder only present registered sections in place; never remove or move other children. */
export function reorderSections<T>(
  children: readonly T[],
  order: readonly string[],
  id: (child: T) => string | undefined,
  hidden: ReadonlySet<string> = new Set(),
): T[] {
  const registered = new Set(order);
  const movable = children.filter((child) => registered.has(id(child) || ""));
  const sorted = [...movable].sort((a, b) => order.indexOf(id(a)!) - order.indexOf(id(b)!));
  let index = 0;
  return children
    .map((child) => (registered.has(id(child) || "") ? sorted[index++] : child))
    .filter((child) => {
      const key = id(child);
      return !key || !hidden.has(key) || PROTECTED_SECTIONS.has(key);
    });
}
