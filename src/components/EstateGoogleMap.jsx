import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compass, ExternalLink, Minus, Plus } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { PrimaryLogo } from "@/components/Logo";
import { CONTACT } from "@/data/estate";

// Verified coordinates for The Creston Hill & Khao Yai National Park regional label
const ESTATE_COORDS = { lat: 14.5096, lng: 101.3825 };
const NATIONAL_PARK_COORDS = { lat: 14.478, lng: 101.326 };
const INITIAL_CENTER = { lat: 14.504, lng: 101.378 };

const TILE_SIZE = 256;
const MIN_ZOOM = 10;
const MAX_ZOOM = 14;
const DEFAULT_ZOOM = 12;

function latLngToWorldPx(lat, lng, zoom) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sinLat));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function worldPxToLatLng(x, y, zoom) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

export default function EstateGoogleMap({
  className = "mt-6",
  heightClass = "h-[440px] sm:h-[520px] lg:h-[560px]",
} = {}) {
  const { lang } = useLanguage();
  const isThai = lang === "th";

  const viewportRef = useRef(null);
  const [size, setSize] = useState({ w: 1200, h: 540 });
  const [center, setCenter] = useState(INITIAL_CENTER);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originWorldX: 0,
    originWorldY: 0,
  });

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const centerWorld = useMemo(
    () => latLngToWorldPx(center.lat, center.lng, zoom),
    [center.lat, center.lng, zoom],
  );

  const project = useCallback(
    (coords) => {
      const world = latLngToWorldPx(coords.lat, coords.lng, zoom);
      return {
        left: world.x - centerWorld.x + size.w / 2,
        top: world.y - centerWorld.y + size.h / 2,
      };
    },
    [centerWorld.x, centerWorld.y, size.w, size.h, zoom],
  );

  const estatePos = useMemo(() => project(ESTATE_COORDS), [project]);
  const parkPos = useMemo(() => project(NATIONAL_PARK_COORDS), [project]);

  const tiles = useMemo(() => {
    const topLeftX = centerWorld.x - size.w / 2;
    const topLeftY = centerWorld.y - size.h / 2;
    const minTileX = Math.floor(topLeftX / TILE_SIZE) - 1;
    const maxTileX = Math.floor((topLeftX + size.w) / TILE_SIZE) + 1;
    const minTileY = Math.floor(topLeftY / TILE_SIZE) - 1;
    const maxTileY = Math.floor((topLeftY + size.h) / TILE_SIZE) + 1;
    const maxIndex = Math.pow(2, zoom);

    const list = [];
    for (let tx = minTileX; tx <= maxTileX; tx += 1) {
      for (let ty = minTileY; ty <= maxTileY; ty += 1) {
        if (ty < 0 || ty >= maxIndex) continue;
        const wrappedX = ((tx % maxIndex) + maxIndex) % maxIndex;
        list.push({
          key: `${zoom}-${tx}-${ty}`,
          hillshade: `https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/${zoom}/${ty}/${wrappedX}`,
          roads: `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/${zoom}/${ty}/${wrappedX}`,
          left: tx * TILE_SIZE - topLeftX,
          top: ty * TILE_SIZE - topLeftY,
        });
      }
    }
    return list;
  }, [centerWorld.x, centerWorld.y, size.w, size.h, zoom]);

  const handlePointerDown = useCallback(
    (e) => {
      if (e.target.closest("button, a")) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      const cw = latLngToWorldPx(center.lat, center.lng, zoom);
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        originWorldX: cw.x,
        originWorldY: cw.y,
      };
      setDragging(true);
    },
    [center.lat, center.lng, zoom],
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const next = worldPxToLatLng(
        dragRef.current.originWorldX - dx,
        dragRef.current.originWorldY - dy,
        zoom,
      );
      setCenter(next);
    },
    [zoom],
  );

  const handlePointerUp = useCallback((e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  const recenter = () => {
    setCenter(INITIAL_CENTER);
    setZoom(DEFAULT_ZOOM);
  };

  return (
    <div className={className} data-testid="estate-google-map">
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="region"
        aria-label={isThai ? "แผนที่ เดอะ เครสตัน ฮิลล์ เขาใหญ่" : "Map of The Creston Hill, Khao Yai"}
        className={`relative ${heightClass} w-full select-none overflow-hidden border border-[#D8D0C5] bg-[#E6E2D6] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ touchAction: "pan-y" }}
        data-testid="estate-google-map-viewport"
      >
        {/* Layer 1: Calm matte sage & warm limestone topographic wash */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 80% at 24% 72%, rgba(169,185,147,0.62) 0%, rgba(188,199,169,0.34) 48%, rgba(235,231,219,0.22) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Subtle atmospheric perimeter vignette for immersive cartographic depth */}
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            boxShadow: "inset 0 0 64px 12px rgba(247, 242, 234, 0.55)",
          }}
          aria-hidden="true"
        />

        {/* Layer 2: Soft, low-contrast Esri World Hillshade relief (global zoom 10–14, zero watermarks, zero clouds) */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.52] mix-blend-multiply"
          style={{
            filter: "sepia(0.16) hue-rotate(38deg) saturate(0.75) brightness(1.06) contrast(0.84)",
          }}
        >
          {tiles.map((tile) => (
            <img
              key={`hs-${tile.key}`}
              src={tile.hillshade}
              alt=""
              draggable={false}
              className="absolute block h-[256px] w-[256px] max-w-none"
              style={{
                transform: `translate3d(${Math.round(tile.left)}px, ${Math.round(tile.top)}px, 0)`,
              }}
            />
          ))}
        </div>

        {/* Layer 3: Real Khao Yai / Pak Chong road network (Esri World Transportation — screen-blended so black label halos disappear and only crisp ivory roads remain) */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.88] mix-blend-screen"
          style={{
            filter: "grayscale(0.65) brightness(1.12) contrast(1.1)",
          }}
          aria-hidden="true"
        >
          {tiles.map((tile) => (
            <img
              key={`rd-${tile.key}`}
              src={tile.roads}
              alt=""
              draggable={false}
              className="absolute block h-[256px] w-[256px] max-w-none"
              style={{
                transform: `translate3d(${Math.round(tile.left)}px, ${Math.round(tile.top)}px, 0)`,
              }}
            />
          ))}
        </div>

        {/* Subtle Khao Yai National Park Editorial Serif Label with soft ivory halo for crisp legibility */}
        <div
          className="pointer-events-none absolute z-10 px-6 py-3 text-center"
          style={{
            left: `${parkPos.left}px`,
            top: `${parkPos.top}px`,
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at center, rgba(245,240,227,0.72) 0%, rgba(245,240,227,0.28) 55%, rgba(245,240,227,0) 78%)",
          }}
        >
          <p
            className={`font-display text-[18px] font-medium leading-[1.2] text-[#2B211B] sm:text-[20px] ${
              isThai ? "font-editorial-sans text-[14.5px] tracking-normal" : ""
            }`}
          >
            {isThai ? (
              <>
                <span className="block">อุทยานแห่งชาติ</span>
                <span className="block">เขาใหญ่</span>
              </>
            ) : (
              <>
                <span className="block">Khao Yai</span>
                <span className="block">National Park</span>
              </>
            )}
          </p>
        </div>

        {/* Floating Unboxed Espresso Primary Logo + Soft Ivory Radial Halo + Espresso Pin Dot */}
        <div
          className="pointer-events-none absolute z-20"
          style={{
            left: `${estatePos.left}px`,
            top: `${estatePos.top}px`,
            transform: "translate(-50%, -100%)",
          }}
          data-testid="estate-map-logo-pin"
        >
          <div className="relative flex flex-col items-center">
            <div
              className="px-7 py-3"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(245,240,227,0.88) 0%, rgba(245,240,227,0.52) 52%, rgba(245,240,227,0) 78%)",
              }}
            >
              <PrimaryLogo
                dark={false}
                className="h-auto w-[96px] object-contain sm:w-[112px]"
              />
            </div>
            <div className="relative -mt-1 flex items-center justify-center">
              <span className="absolute h-6 w-6 rounded-full bg-[#3B2A22]/18" aria-hidden="true" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-[#3B2A22] ring-2 ring-[#F5F0E3]" />
            </div>
          </div>
        </div>

        {/* Minimal North Compass (Top-Right, matching reference) */}
        <div
          className="pointer-events-none absolute right-5 top-5 z-20 flex flex-col items-center text-[#3B2A22]"
          aria-hidden="true"
        >
          <span className="font-editorial-sans text-[10px] font-medium tracking-[0.12em]">N</span>
          <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" className="mt-0.5">
            <path d="M5 0 L9.5 13 L5 10.2 L0.5 13 Z" />
          </svg>
        </div>

        {/* Subtle Open in Google Maps Pill (Bottom-Left) */}
        <a
          href={CONTACT.googleMaps}
          target="_blank"
          rel="noopener noreferrer"
          className={`absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 border border-[#3B2A22]/20 bg-[#F5F0E3]/92 px-4 py-2.5 font-editorial-sans text-[10.5px] font-medium text-[#3B2A22] shadow-sm backdrop-blur-md transition-colors duration-200 hover:bg-[#3B2A22] hover:text-[#F5F0E3] sm:bottom-5 sm:left-5 ${
            isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
          }`}
          data-testid="estate-map-open-google"
        >
          <span>{isThai ? "เปิดใน Google Maps" : "Open in Google Maps"}</span>
          <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
        </a>

        {/* Minimal Zoom & Re-Center Controls (Bottom-Right) */}
        <div className="absolute bottom-4 right-4 z-20 flex flex-col border border-[#3B2A22]/20 bg-[#F5F0E3]/92 text-[#3B2A22] shadow-sm backdrop-blur-md sm:bottom-5 sm:right-5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))}
            disabled={zoom >= MAX_ZOOM}
            aria-label={isThai ? "ซูมเข้า" : "Zoom in"}
            className="flex h-9 w-9 items-center justify-center transition-colors hover:bg-[#3B2A22] hover:text-[#F5F0E3] disabled:opacity-35"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 1))}
            disabled={zoom <= MIN_ZOOM}
            aria-label={isThai ? "ซูมออก" : "Zoom out"}
            className="flex h-9 w-9 items-center justify-center border-t border-[#3B2A22]/15 transition-colors hover:bg-[#3B2A22] hover:text-[#F5F0E3] disabled:opacity-35"
          >
            <Minus className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={recenter}
            aria-label={isThai ? "กลับสู่ตำแหน่ง เดอะ เครสตัน ฮิลล์" : "Centre on The Creston Hill"}
            title={isThai ? "กลับสู่ตำแหน่ง เดอะ เครสตัน ฮิลล์" : "Centre on The Creston Hill"}
            className="flex h-9 w-9 items-center justify-center border-t border-[#3B2A22]/15 transition-colors hover:bg-[#3B2A22] hover:text-[#F5F0E3]"
          >
            <Compass className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
