/** Stable identifiers for real existing sections; hero, navigation, legal and enquiry controls stay fixed. */
export const HERITAGE_SECTIONS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  home: ["home-quote-section", "home-intro", "home-intro-pillars", "home-architectural-references", "home-materiality", "home-legacy", "home-photograph"],
  philosophy: ["legacy-intro-title", "legacy-pillars", "legacy-our-role", "legacy-valley-interlude"],
  collections: ["collections-land-summary", "collections-arch"],
  "architectural-language": ["arch-lang-materials", "arch-lang-principles"],
  lifestyles: ["lifestyles-moments", "lifestyles-gallery"],
  "creston-i": ["residence-overview", "residence-completed-photography"],
  "creston-ii": ["residence-overview", "residence-completed-photography"],
  "creston-iii": ["residence-overview", "residence-completed-photography"],
  "creston-iv": ["residence-overview", "residence-completed-photography"],
  experiences: ["experience-registry", "experience-references", "experience-walk", "experience-panorama"],
});
export type HeritageLayout = Record<string, string[]>;
export function isHeritageLayout(value: unknown): value is HeritageLayout {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(([page, order]) => {
    if (!Object.hasOwn(HERITAGE_SECTIONS, page)) return false;
    const expected = HERITAGE_SECTIONS[page];
    return Array.isArray(order) && order.length === expected.length &&
      new Set(order).size === expected.length && order.every(key => typeof key === "string" && expected.includes(key));
  });
}
export function normalizeHeritageLayout(value: unknown): HeritageLayout {
  return isHeritageLayout(value) ? value : {};
}
export function sectionOrder(page: string, layout: HeritageLayout = {}): readonly string[] {
  return Object.hasOwn(layout, page) && Object.hasOwn(HERITAGE_SECTIONS, page) && isHeritageLayout({ [page]: layout[page] })
    ? layout[page] : (Object.hasOwn(HERITAGE_SECTIONS, page) ? HERITAGE_SECTIONS[page] : []);
}
/** Reorder only present registered sections in place; never remove or move other children. */
export function reorderSections<T>(children: readonly T[], order: readonly string[], id: (child: T) => string | undefined): T[] {
  const registered = new Set(order);
  const movable = children.filter(child => registered.has(id(child) || ""));
  const sorted = [...movable].sort((a, b) => order.indexOf(id(a)!) - order.indexOf(id(b)!));
  let index = 0;
  return children.map(child => registered.has(id(child) || "") ? sorted[index++] : child);
}
