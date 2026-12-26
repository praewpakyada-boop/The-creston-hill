import { useState } from "react";
import { Eye, EyeOff, GripVertical, Lock, RotateCcw } from "lucide-react";
import {
  APPROVED_MEDIA_ALIGN,
  APPROVED_MEDIA_ASPECT,
  APPROVED_SPACING,
  APPROVED_VARIANTS,
  HERITAGE_SECTIONS,
  PROTECTED_SECTIONS,
  getPageLayoutConfig,
} from "@/lib/heritageLayout";
import { writeLayoutOverrides } from "@/lib/heritageLayoutClient";

const LABELS = {
  "home-quote-section": "Opening editorial statement",
  "home-intro": "The land — editorial introduction",
  "home-intro-pillars": "Estate principles",
  "home-architectural-references": "Creston I–IV references",
  "home-materiality": "Materiality trio",
  "home-legacy": "The wider valley",
  "home-photograph": "Panoramic estate film",
  "legacy-intro-title": "Opening statement — Serenity",
  "legacy-dimension-land": "Chapter I — The Land",
  "legacy-dimension-architecture": "Chapter II — The Architecture",
  "legacy-dimension-individuality": "Chapter III — The Individuality",
  "legacy-valley-interlude": "Valley mist interlude",
  "legacy-dimension-environment": "Chapter IV — The Environment",
  "legacy-dimension-permanence": "Chapter V — The Permanence",
  "collections-land-summary": "Land & architectural language index",
  "collections-arch": "Creston I–IV architectural references",
  "arch-lang-materials": "Material detail plates",
  "arch-lang-principles": "Four guiding principles",
  "lifestyles-moments": "Morning · Afternoon · Evening triptych",
  "lifestyles-gallery": "Photographic essay gallery",
  "residence-overview": "Overview & specifications",
  "residence-completed-photography": "Monograph photography",
  "experience-registry": "Experience register",
  "experience-references": "References",
  "experience-walk": "Walkthrough",
  "experience-panorama": "Panorama",
};

export default function HeritageLayoutPanel({ page, layout, disabled, onDraft }) {
  const [dragIndex, setDragIndex] = useState(null);
  const config = getPageLayoutConfig(page, layout);
  const order = config.order;
  const hiddenSet = new Set(config.hidden || []);
  const editable = Object.hasOwn(HERITAGE_SECTIONS, page);

  const commitPageConfig = (nextConfig) => {
    if (disabled || !editable) return;
    writeLayoutOverrides({
      ...layout,
      [page]: {
        order: nextConfig.order,
        ...(nextConfig.hidden?.length ? { hidden: nextConfig.hidden } : {}),
        ...(nextConfig.spacing && nextConfig.spacing !== "standard" ? { spacing: nextConfig.spacing } : {}),
        ...(nextConfig.variant && nextConfig.variant !== "editorial" ? { variant: nextConfig.variant } : {}),
        ...(nextConfig.mediaAlign && nextConfig.mediaAlign !== "center" ? { mediaAlign: nextConfig.mediaAlign } : {}),
        ...(nextConfig.mediaAspect && nextConfig.mediaAspect !== "default" ? { mediaAspect: nextConfig.mediaAspect } : {}),
      },
    });
    onDraft();
  };

  const move = (fromIndex, toIndex) => {
    if (disabled || toIndex < 0 || toIndex >= order.length || fromIndex === toIndex) return;
    const nextOrder = [...order];
    const [moved] = nextOrder.splice(fromIndex, 1);
    nextOrder.splice(toIndex, 0, moved);
    commitPageConfig({ ...config, order: nextOrder });
  };

  const toggleHidden = (sectionId) => {
    if (disabled || PROTECTED_SECTIONS.has(sectionId)) return;
    const nextHidden = new Set(hiddenSet);
    if (nextHidden.has(sectionId)) {
      nextHidden.delete(sectionId);
    } else if (nextHidden.size < order.length - 1) {
      nextHidden.add(sectionId);
    }
    commitPageConfig({ ...config, hidden: [...nextHidden] });
  };

  return (
    <section data-testid="heritage-layout-panel" className="space-y-4 p-1">
      <div className="border-b border-[#D8D0C5] pb-3">
        <h3 className="font-display text-2xl font-light text-[#4A3B34]">Editorial Layout Builder</h3>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[#625D58]">
          Drag or step chapters to reorder, toggle optional sections, and adjust approved CI spacing and framing.
          Hero, navigation, legal, disclaimers, and enquiry controls stay protected.
        </p>
      </div>

      {!editable ? (
        <p role="status" className="border border-[#D8D0C5] bg-white p-3 text-xs text-[#625D58]">
          This route preserves a fixed functional sequence to protect its masterplan, map, enquiry, or legal structure.
        </p>
      ) : (
        <>
          <div>
            <p className="mb-2 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4A3B34]">
              Chapter Order &amp; Visibility ({order.length})
            </p>
            <ol className="space-y-2">
              {order.map((id, index) => {
                const isProtected = PROTECTED_SECTIONS.has(id);
                const isHidden = hiddenSet.has(id);
                const label = LABELS[id] || id;
                return (
                  <li
                    key={id}
                    draggable={!disabled}
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragIndex !== null && dragIndex !== index) {
                        move(dragIndex, index);
                      }
                      setDragIndex(null);
                    }}
                    onDragEnd={() => setDragIndex(null)}
                    className={`flex items-center gap-1.5 border p-2 transition-colors ${
                      dragIndex === index
                        ? "border-[#4A3B34] bg-[#EFE7DC]"
                        : isHidden
                          ? "border-dashed border-[#D8D0C5] bg-[#F7F2EA]/70 opacity-65"
                          : "border-[#D8D0C5] bg-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="cursor-grab text-[#81736A]"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-[#4A3B34]">{label}</span>
                      <span className="block font-mono text-[9.5px] text-[#81736A]">
                        {isProtected ? "Protected chapter" : isHidden ? "Hidden in draft" : "Visible"}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label={isProtected ? `${label} is protected` : isHidden ? `Show ${label}` : `Hide ${label}`}
                      disabled={disabled || isProtected}
                      onClick={() => toggleHidden(id)}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#D8D0C5] text-[#4A3B34] hover:border-[#4A3B34] disabled:opacity-35"
                      title={isProtected ? "Protected section cannot be hidden" : isHidden ? "Show section" : "Hide section"}
                    >
                      {isProtected ? (
                        <Lock className="h-3 w-3" />
                      ) : isHidden ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${label} up`}
                      disabled={disabled || index === 0}
                      onClick={() => move(index, index - 1)}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#81736A] text-xs text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-35"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${label} down`}
                      disabled={disabled || index === order.length - 1}
                      onClick={() => move(index, index + 1)}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#81736A] text-xs text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-35"
                    >
                      ↓
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Approved Spacing, Layout Variant, Image Alignment & Aspect Controls */}
          <div className="space-y-3 border-t border-[#D8D0C5] pt-3">
            <p className="font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4A3B34]">
              Approved Editorial Controls
            </p>

            <label className="block text-[11px] text-[#625D58]">
              Section Vertical Rhythm
              <select
                value={config.spacing}
                disabled={disabled}
                onChange={(e) => commitPageConfig({ ...config, spacing: e.target.value })}
                className="mt-1 h-8 w-full border border-[#D8D0C5] bg-white px-2 text-[12px] text-[#4A3B34]"
                data-testid="heritage-spacing-select"
              >
                {APPROVED_SPACING.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp === "compact" ? "Compact (72–104 px)" : sp === "generous" ? "Generous (144–180 px)" : "Standard Monograph (120–156 px)"}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-[11px] text-[#625D58]">
              Editorial Composition Variant
              <select
                value={config.variant}
                disabled={disabled}
                onChange={(e) => commitPageConfig({ ...config, variant: e.target.value })}
                className="mt-1 h-8 w-full border border-[#D8D0C5] bg-white px-2 text-[12px] text-[#4A3B34]"
                data-testid="heritage-variant-select"
              >
                {APPROVED_VARIANTS.map((v) => (
                  <option key={v} value={v}>
                    {v === "editorial" ? "Swiss Asymmetric Editorial" : v === "monograph" ? "Staggered Monograph" : "Panoramic Full-Width"}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-[11px] text-[#625D58]">
                Image Alignment
                <select
                  value={config.mediaAlign}
                  disabled={disabled}
                  onChange={(e) => commitPageConfig({ ...config, mediaAlign: e.target.value })}
                  className="mt-1 h-8 w-full border border-[#D8D0C5] bg-white px-2 text-[12px] text-[#4A3B34]"
                  data-testid="heritage-align-select"
                >
                  {APPROVED_MEDIA_ALIGN.map((al) => (
                    <option key={al} value={al}>
                      {al[0].toUpperCase() + al.slice(1)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-[11px] text-[#625D58]">
                Image Aspect Ratio
                <select
                  value={config.mediaAspect}
                  disabled={disabled}
                  onChange={(e) => commitPageConfig({ ...config, mediaAspect: e.target.value })}
                  className="mt-1 h-8 w-full border border-[#D8D0C5] bg-white px-2 text-[12px] text-[#4A3B34]"
                  data-testid="heritage-aspect-select"
                >
                  {APPROVED_MEDIA_ASPECT.map((ar) => (
                    <option key={ar} value={ar}>
                      {ar === "default" ? "Default" : ar}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="border-t border-[#D8D0C5] pt-3">
            <button
              type="button"
              disabled={disabled}
              className="inline-flex w-full items-center justify-center gap-1.5 border border-[#4A3B34] bg-white px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] disabled:opacity-40"
              onClick={() => {
                const next = { ...layout };
                delete next[page];
                writeLayoutOverrides(next);
                onDraft();
              }}
              data-testid="heritage-layout-reset"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restore editorial order</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
