import { normalizeHeritageLayout } from "./heritageLayout";
import { OVERRIDES_EVENT } from "./siteOverrides";
const KEY = "ch_heritage_layout_v1";
export function readLayoutOverrides() {
  try { return normalizeHeritageLayout(JSON.parse(window.localStorage.getItem(KEY) || "{}")); }
  catch { return {}; }
}
export function writeLayoutOverrides(value) {
  window.localStorage.setItem(KEY, JSON.stringify(normalizeHeritageLayout(value)));
  window.dispatchEvent(new CustomEvent(OVERRIDES_EVENT, { detail: { type: "layout" } }));
}
