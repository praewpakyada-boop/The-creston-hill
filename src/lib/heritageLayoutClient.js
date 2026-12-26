import { notifyOverridesChanged } from "@/lib/siteOverrides";
import { normalizeHeritageLayout } from "@/lib/heritageLayout";

export const LAYOUT_OVERRIDES_KEY = "ch_heritage_layout_overrides_v1";

export function readLayoutOverrides() {
  if (typeof window === "undefined") return {};
  try {
    return normalizeHeritageLayout(
      JSON.parse(window.localStorage.getItem(LAYOUT_OVERRIDES_KEY) || "{}"),
    );
  } catch {
    return {};
  }
}

export function writeLayoutOverrides(next) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    LAYOUT_OVERRIDES_KEY,
    JSON.stringify(normalizeHeritageLayout(next)),
  );
  notifyOverridesChanged("layout");
}
