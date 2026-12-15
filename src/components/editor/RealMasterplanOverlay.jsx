import { useState } from "react";
import { ExternalLink, Layers, MapPin, ZoomIn, ZoomOut } from "lucide-react";
import { IMG, ZONES } from "@/data/estate";

/**
 * Reference-First Real Masterplan & Drone Aerial Interactive Plate:
 * Uses THE CRESTON HILL's verified archive masterplan (/assets/masterplan.webp)
 * blended seamlessly with the real Khao Yai drone aerial (/assets/project-aerial.webp).
 */
export default function RealMasterplanOverlay({ onOpenMasterplanPage }) {
  const [aerialBlend, setAerialBlend] = useState(0); // 0 = Masterplan drawing, 100 = Real Drone Aerial
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });
  const [activeZoneKey, setActiveZoneKey] = useState("a");

  const activeZone = ZONES.find((z) => z.key === activeZoneKey) || ZONES[0];

  const onPointerDown = (e) => {
    setDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
  };
  const onPointerUp = () => setDragging(false);

  return (
    <div className="flex h-full w-full flex-col bg-[#161412] text-[#F7F2EA]" data-testid="real-masterplan-viewer">
      {/* Top Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#1F1C19] px-4 py-2">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-[#C4AD8A]" />
          <span className="font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#C4AD8A]">
            Verified Masterplan ↔ Khao Yai Drone Aerial
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-white/15 bg-[#161412]">
            {[
              { label: "Masterplan", val: 0 },
              { label: "50 / 50", val: 50 },
              { label: "Drone Aerial", val: 100 },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => setAerialBlend(btn.val)}
                className={`px-2 py-1 text-[10px] uppercase tracking-[0.08em] ${
                  aerialBlend === btn.val
                    ? "bg-[#C4AD8A] font-semibold text-[#161518]"
                    : "text-[#D8D0C5] hover:text-white"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <input
            aria-label="Masterplan to Drone Aerial blend"
            type="range"
            min="0"
            max="100"
            value={aerialBlend}
            onChange={(e) => setAerialBlend(Number(e.target.value))}
            className="w-24 accent-[#C4AD8A]"
          />

          <div className="flex items-center gap-1 border-l border-white/15 pl-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
              className="border border-white/15 p-1 text-[#E5DDD2] hover:border-[#C4AD8A]"
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-[10.5px] text-[#E5DDD2]">{zoom.toFixed(1)}x</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.35).toFixed(2))))}
              className="border border-white/15 p-1 text-[#E5DDD2] hover:border-[#C4AD8A]"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="ml-1 text-[10px] uppercase text-[#C4AD8A] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* High-Res Interactive Plate Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className={`relative min-h-0 flex-1 overflow-hidden bg-[#141210] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          className="relative flex h-full w-full items-center justify-center p-4"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center center",
            transition: dragging ? "none" : "transform 120ms ease-out",
          }}
        >
          <img
            src={IMG.masterplan}
            alt="The Creston Hill verified archive masterplan"
            draggable={false}
            className="max-h-full max-w-full select-none object-contain"
          />
          <img
            src={IMG.estateAerial}
            alt="The Creston Hill Khao Yai valley drone aerial"
            draggable={false}
            style={{ opacity: aerialBlend / 100 }}
            className="pointer-events-none absolute inset-4 m-auto max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] select-none object-contain transition-opacity duration-150"
          />
        </div>
      </div>

      {/* Verified 8-Zone Reference Footer Strip */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-[#1F1C19] px-4 py-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-[#A49386]">
            <MapPin className="h-3 w-3 text-[#C4AD8A]" />
            Archive Zones:
          </span>
          {ZONES.map((z) => (
            <button
              key={z.key}
              type="button"
              onClick={() => setActiveZoneKey(z.key)}
              className={`border px-2 py-0.5 font-editorial-sans text-[10px] ${
                activeZone.key === z.key
                  ? "border-[#C4AD8A] bg-[#C4AD8A] font-semibold text-[#161518]"
                  : "border-white/15 bg-[#161412] text-[#D8D0C5] hover:border-[#C4AD8A]"
              }`}
            >
              {z.label} ({z.range})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenMasterplanPage}
          className="inline-flex items-center gap-1 border border-[#C4AD8A]/60 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#C4AD8A] hover:bg-[#C4AD8A] hover:text-[#161518]"
        >
          <span>Open Live Masterplan Page</span>
          <ExternalLink className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
