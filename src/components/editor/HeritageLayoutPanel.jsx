import { HERITAGE_SECTIONS, sectionOrder } from "@/lib/heritageLayout";
import { writeLayoutOverrides } from "@/lib/heritageLayoutClient";
const LABELS = {
  "home-quote-section": "Opening editorial statement", "home-intro": "The land — editorial introduction",
  "home-intro-pillars": "Estate principles", "home-architectural-references": "Creston I–IV references",
  "home-materiality": "Materiality", "home-legacy": "The wider valley", "home-photograph": "Landscape film",
  "legacy-intro-title": "Philosophy introduction", "legacy-pillars": "Philosophy pillars", "legacy-our-role": "Our role",
  "legacy-valley-interlude": "Valley photograph", "collections-land-summary": "Land collection",
  "collections-arch": "Architectural references", "arch-lang-materials": "Materials", "arch-lang-principles": "Principles",
  "lifestyles-moments": "Lifestyle moments", "lifestyles-gallery": "Photo gallery", "residence-overview": "Overview & specifications",
  "residence-completed-photography": "Photography", "experience-registry": "Experience register",
  "experience-references": "References", "experience-walk": "Walkthrough", "experience-panorama": "Panorama",
};
export default function HeritageLayoutPanel({ page, layout, disabled, onDraft }) {
  const order = sectionOrder(page, layout);
  const move = (index, direction) => {
    if (disabled || index + direction < 0 || index + direction >= order.length) return;
    const next = [...order];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    writeLayoutOverrides({ ...layout, [page]: next });
    onDraft();
  };
  return <section data-testid="heritage-layout-panel" className="space-y-3 p-3">
    <h3 className="font-display text-2xl">Editorial layout</h3>
    <p className="text-xs leading-relaxed">Reorder existing chapters in both languages. Hero, navigation, legal and contact controls remain fixed. Changes stay in your private draft.</p>
    {!Object.hasOwn(HERITAGE_SECTIONS, page) ? <p role="status" className="text-xs">This page has a fixed editorial sequence to protect its functional flow.</p> :
      <><ol className="space-y-2">{order.map((id, index) => <li key={id} className="flex items-center gap-2 border border-[#D8D0C5] bg-white p-2">
        <span className="flex-1 text-xs">{LABELS[id] || id}</span>
        <button type="button" aria-label={"Move " + (LABELS[id] || id) + " up"} disabled={disabled || index === 0} onClick={() => move(index, -1)} className="min-h-11 min-w-11 border border-[#81736A] disabled:opacity-40">↑</button>
        <button type="button" aria-label={"Move " + (LABELS[id] || id) + " down"} disabled={disabled || index === order.length - 1} onClick={() => move(index, 1)} className="min-h-11 min-w-11 border border-[#81736A] disabled:opacity-40">↓</button>
      </li>)}</ol><button type="button" disabled={disabled} className="border border-[#4A3B34] px-3 py-2 text-xs disabled:opacity-40" onClick={() => { const next = {...layout}; delete next[page]; writeLayoutOverrides(next); onDraft(); }}>Restore editorial order</button></>}
  </section>;
}
