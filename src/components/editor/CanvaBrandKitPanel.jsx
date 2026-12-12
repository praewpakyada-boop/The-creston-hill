import { useMemo, useState } from "react";
import { Check, Copy, Film, Image as ImageIcon, Palette, Search, Sparkles, Type } from "lucide-react";
import { PrimaryLogo } from "@/components/Logo";
import { MEDIA_SLOTS } from "@/data/mediaSlots";

const ARCHITECTURAL_NEUTRALS = [
  { name: "Pearl Ivory", hex: "#F7F2EA", role: "Primary Canvas" },
  { name: "Warm Ivory", hex: "#EFE7DC", role: "Secondary Band" },
  { name: "Sand Linen", hex: "#E5DDD2", role: "Interactive Hover" },
  { name: "Limestone Mist", hex: "#D8D0C5", role: "Hairlines & Frames" },
  { name: "Champagne Sand", hex: "#C4AD8A", role: "Accent Rule" },
  { name: "Warm Taupe", hex: "#A49386", role: "Subtle Indicator" },
  { name: "Stone Umber", hex: "#81736A", role: "Quiet Label" },
  { name: "Charcoal Earth", hex: "#625D58", role: "Secondary Ink" },
  { name: "Dark Walnut", hex: "#4A3B34", role: "Primary Ink" },
];

const TYPOGRAPHY_SPECIMENS = [
  {
    name: "Cormorant Garamond",
    role: "Display Serif · Headings & Editorial Quotes",
    sample: "Privacy Begins With Distance.",
    cls: "font-display text-[20px] font-light text-[#4A3B34]",
  },
  {
    name: "Inter",
    role: "Editorial Sans · EN Body, Eyebrows & Navigation",
    sample: "THE CRESTON HILL · KHAO YAI ESTATE",
    cls: "font-editorial-sans text-[11.5px] uppercase tracking-[0.18em] text-[#625D58]",
  },
  {
    name: "Noto Sans Thai",
    role: "Thai Editorial · Upright Only (No Italics)",
    sample: "เดอะ เครสตัน ฮิลล์ · เขาใหญ่ ปากช่อง",
    cls: "font-thai text-[14px] font-normal not-italic text-[#4A3B34]",
  },
];

/**
 * Canva Brand Kit & One-Click Verified Asset Picker panel for the unified studio.
 */
export default function CanvaBrandKitPanel({
  activeSlot,
  onApplyAsset,
  cloudLibrary = [],
  showToast,
}) {
  const [copiedHex, setCopiedHex] = useState("");
  const [assetFilter, setAssetFilter] = useState("all"); // "all" | "image" | "video"
  const [assetQuery, setAssetQuery] = useState("");

  const catalog = useMemo(() => {
    const seen = new Set();
    const list = [];

    for (const item of cloudLibrary) {
      if (!item?.url || seen.has(item.url)) continue;
      seen.add(item.url);
      list.push({
        id: item.id || item.url,
        src: item.url,
        kind: item.kind || "image",
        label: item.fileName || "Cloud Upload",
        source: "Cloud CDN",
      });
    }

    for (const slot of MEDIA_SLOTS) {
      if (!slot.defaultSrc || seen.has(slot.defaultSrc)) continue;
      seen.add(slot.defaultSrc);
      list.push({
        id: slot.id,
        src: slot.defaultSrc,
        poster: slot.defaultPoster || null,
        kind: slot.defaultKind || "image",
        label: slot.label,
        source: slot.page,
      });
    }

    return list;
  }, [cloudLibrary]);

  const filteredCatalog = useMemo(() => {
    const q = assetQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      if (assetFilter !== "all" && item.kind !== assetFilter) return false;
      if (!q) return true;
      return `${item.label} ${item.src} ${item.source}`.toLowerCase().includes(q);
    });
  }, [catalog, assetFilter, assetQuery]);

  const handleCopyHex = async (hex, name) => {
    try {
      await navigator.clipboard?.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(""), 1400);
      showToast?.(`Copied ${name} (${hex})`);
    } catch {
      showToast?.(`${name}: ${hex}`);
    }
  };

  return (
    <div className="space-y-5 text-[#4A3B34]" data-testid="canva-brand-kit-panel">
      {/* Canva Palette: 9 Architectural Neutrals */}
      <section className="border border-[#D8D0C5] bg-white p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
            <Palette className="h-3.5 w-3.5 text-[#81736A]" />
            Canva Brand Kit · 9 Neutrals
          </span>
          <span className="text-[10px] text-[#81736A]">Click swatch to copy</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {ARCHITECTURAL_NEUTRALS.map((swatch) => {
            const isCopied = copiedHex === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => handleCopyHex(swatch.hex, swatch.name)}
                className="group flex flex-col border border-[#D8D0C5] bg-[#FBF8F3] p-1.5 text-left transition-colors hover:border-[#4A3B34]"
              >
                <div
                  className="flex h-8 w-full items-center justify-end border border-[#D8D0C5]/60 px-1.5"
                  style={{ backgroundColor: swatch.hex }}
                >
                  {isCopied ? (
                    <Check className="h-3 w-3 text-white drop-shadow" />
                  ) : (
                    <Copy className="h-2.5 w-2.5 text-white/0 transition-opacity group-hover:text-white/90" />
                  )}
                </div>
                <p className="mt-1 truncate text-[10px] font-semibold text-[#4A3B34]">{swatch.name}</p>
                <p className="font-mono text-[9.5px] text-[#625D58]">{swatch.hex}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography & Official Brand Marks */}
      <section className="border border-[#D8D0C5] bg-white p-3.5">
        <div className="mb-2.5 flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Type className="h-3.5 w-3.5 text-[#81736A]" />
          <span>Typography & Logos</span>
        </div>

        <div className="space-y-2.5">
          {TYPOGRAPHY_SPECIMENS.map((spec) => (
            <div key={spec.name} className="border-b border-[#EFE7DC] pb-2 last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between text-[10px] text-[#81736A]">
                <span className="font-semibold text-[#4A3B34]">{spec.name}</span>
                <span>{spec.role}</span>
              </div>
              <p className={`mt-0.5 ${spec.cls}`}>{spec.sample}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="flex items-center justify-center border border-[#D8D0C5] bg-[#F7F2EA] p-3">
            <PrimaryLogo className="h-9 w-auto" />
          </div>
          <div className="flex items-center justify-center border border-[#4A3B34] bg-[#4A3B34] p-3">
            <PrimaryLogo dark className="h-9 w-auto" />
          </div>
        </div>
      </section>

      {/* Quick Swap Verified Project Media Picker */}
      <section className="border border-[#D8D0C5] bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
            <Sparkles className="h-3.5 w-3.5 text-[#81736A]" />
            1-Click Swap ({filteredCatalog.length})
          </span>
          <div className="flex border border-[#D8D0C5] bg-[#F7F2EA]">
            {[
              { id: "all", label: "All" },
              { id: "image", label: "Photo" },
              { id: "video", label: "Video" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAssetFilter(f.id)}
                className={`px-2 py-0.5 text-[10px] uppercase ${
                  assetFilter === f.id ? "bg-[#4A3B34] text-[#F7F2EA]" : "text-[#625D58]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mb-2 text-[11px] text-[#625D58]">
          {activeSlot ? (
            <>
              Click any item below to apply directly to{" "}
              <strong className="text-[#4A3B34]">{activeSlot.label}</strong>
            </>
          ) : (
            "Select a layer or click an element in the canvas first."
          )}
        </p>

        <div className="relative mb-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#625D58]" />
          <input
            type="search"
            value={assetQuery}
            onChange={(e) => setAssetQuery(e.target.value)}
            placeholder="Filter verified estate media..."
            className="h-7 w-full border border-[#D8D0C5] bg-[#F7F2EA] pl-8 pr-2 text-[11.5px] outline-none focus:border-[#4A3B34]"
          />
        </div>

        <div className="grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pr-0.5">
          {filteredCatalog.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!activeSlot}
              onClick={() => onApplyAsset(item)}
              className="group border border-[#D8D0C5] bg-[#FBF8F3] p-1.5 text-left transition-colors hover:border-[#4A3B34] disabled:opacity-45"
              title={`Apply ${item.label} to selected slot`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1E1A18]">
                {item.kind === "video" ? (
                  <video
                    src={item.src}
                    poster={item.poster || undefined}
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img src={item.src} alt="" className="h-full w-full object-cover" loading="lazy" />
                )}
                <span className="absolute right-1 top-1 inline-flex items-center gap-0.5 bg-[#4A3B34]/90 px-1 py-0.5 text-[8.5px] uppercase text-[#F7F2EA]">
                  {item.kind === "video" ? <Film className="h-2.5 w-2.5" /> : <ImageIcon className="h-2.5 w-2.5" />}
                  {item.kind}
                </span>
              </div>
              <p className="mt-1 truncate text-[10.5px] font-medium text-[#4A3B34] group-hover:underline">
                {item.label}
              </p>
              <p className="truncate text-[9.5px] text-[#81736A]">{item.source}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
