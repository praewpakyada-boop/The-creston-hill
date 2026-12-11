import { useEffect, useRef, useState } from "react";
import { Compass, ExternalLink, Globe, Loader2, Play, Square } from "lucide-react";

const CRESTON_CENTER = { lat: 14.50635, lng: 101.38336, altitude: 380 };

const EARTH_PRESETS = [
  {
    id: "valley-overview",
    label: "Valley Overview",
    camera: { center: CRESTON_CENTER, range: 1150, tilt: 56, heading: 342 },
  },
  {
    id: "lakeside-villas",
    label: "Lakeside Villas",
    camera: { center: { lat: 14.50605, lng: 101.3821, altitude: 380 }, range: 420, tilt: 66, heading: 55 },
  },
  {
    id: "ridgeline",
    label: "Khao Yai Ridge",
    camera: { center: { lat: 14.5066, lng: 101.3838, altitude: 385 }, range: 780, tilt: 74, heading: 20 },
  },
  {
    id: "top-down",
    label: "Top-Down Plan",
    camera: { center: CRESTON_CENTER, range: 1450, tilt: 0, heading: 0 },
  },
  {
    id: "entrance",
    label: "West Gatehouse",
    camera: { center: { lat: 14.50535, lng: 101.3792, altitude: 380 }, range: 360, tilt: 62, heading: 82 },
  },
];

let gmapsScriptPromise = null;

function loadGoogleMapsScript(apiKey) {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser required."));
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps);
  if (gmapsScriptPromise) return gmapsScriptPromise;

  gmapsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-ch-gmaps="1"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google.maps), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Maps API.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=beta&libraries=maps3d,maps`;
    script.async = true;
    script.defer = true;
    script.dataset.chGmaps = "1";
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps namespace unavailable."));
    };
    script.onerror = () => {
      gmapsScriptPromise = null;
      reject(new Error("Could not load Google Maps JavaScript API."));
    };
    document.head.appendChild(script);
  });

  return gmapsScriptPromise;
}

/**
 * Real Photorealistic 3D Google Earth / Google Maps 3D Viewer centered on
 * THE CRESTON HILL, Khao Yai (14°30'22.86"N, 101°23'00.09"E).
 */
export default function GoogleEarth3DViewer() {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "").trim();
  const hostRef = useRef(null);
  const map3dRef = useRef(null);
  const map2dRef = useRef(null);

  const [status, setStatus] = useState(apiKey ? "loading" : "missing-key"); // loading | 3d | 2d | error | missing-key
  const [errorMsg, setErrorMsg] = useState("");
  const [activePreset, setActivePreset] = useState("valley-overview");
  const [showLabels, setShowLabels] = useState(false);
  const [orbiting, setOrbiting] = useState(false);

  useEffect(() => {
    if (!apiKey || !hostRef.current) return undefined;
    let cancelled = false;
    const host = hostRef.current;

    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (!cancelled) {
        setStatus("error");
        setErrorMsg(
          "Google Maps API key authorization failed. Enable 'Maps JavaScript API' & 'Map Tiles API' and allow this domain in Google Cloud Console.",
        );
      }
    };

    const mountMap = async () => {
      try {
        setStatus("loading");
        setErrorMsg("");
        const gmaps = await loadGoogleMapsScript(apiKey);
        if (cancelled || !host) return;

        host.innerHTML = "";

        // Try Photorealistic 3D Tiles (Google Earth 3D in browser)
        try {
          const maps3dLib = await gmaps.importLibrary("maps3d");
          if (cancelled || !host) return;
          const Map3DElement = maps3dLib?.Map3DElement;
          if (!Map3DElement) throw new Error("Map3DElement not supported");

          const map3d = new Map3DElement({
            center: CRESTON_CENTER,
            range: 1150,
            tilt: 56,
            heading: 342,
            mode: "SATELLITE",
          });
          map3d.style.width = "100%";
          map3d.style.height = "100%";
          map3d.style.display = "block";
          host.appendChild(map3d);
          map3dRef.current = map3d;
          map2dRef.current = null;
          setStatus("3d");
          return;
        } catch {
          // Graceful fallback to 45° Tilt Satellite Map
          const mapsLib = await gmaps.importLibrary("maps");
          if (cancelled || !host) return;
          const mapDiv = document.createElement("div");
          mapDiv.style.width = "100%";
          mapDiv.style.height = "100%";
          host.appendChild(mapDiv);
          const map2d = new mapsLib.Map(mapDiv, {
            center: { lat: CRESTON_CENTER.lat, lng: CRESTON_CENTER.lng },
            zoom: 17,
            mapTypeId: "satellite",
            tilt: 45,
            heading: 342,
            streetViewControl: false,
            fullscreenControl: true,
          });
          map2dRef.current = map2d;
          map3dRef.current = null;
          setStatus("2d");
        }
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setErrorMsg(err?.message || "Could not initialize Google Earth 3D.");
        }
      }
    };

    mountMap();

    return () => {
      cancelled = true;
      window.gm_authFailure = prevAuthFailure;
      if (map3dRef.current?.stopCameraAnimation) {
        try {
          map3dRef.current.stopCameraAnimation();
        } catch {
          // ignore
        }
      }
      map3dRef.current = null;
      map2dRef.current = null;
      if (host) host.innerHTML = "";
    };
  }, [apiKey]);

  const toggleModeLabels = () => {
    const next = !showLabels;
    setShowLabels(next);
    if (map3dRef.current) {
      map3dRef.current.mode = next ? "HYBRID" : "SATELLITE";
    } else if (map2dRef.current) {
      map2dRef.current.setMapTypeId(next ? "hybrid" : "satellite");
    }
  };

  const flyToPreset = (preset) => {
    setActivePreset(preset.id);
    setOrbiting(false);
    if (map3dRef.current) {
      try {
        map3dRef.current.stopCameraAnimation?.();
        if (typeof map3dRef.current.flyCameraTo === "function") {
          map3dRef.current.flyCameraTo({
            endCamera: preset.camera,
            durationMillis: 2200,
          });
        } else {
          map3dRef.current.center = preset.camera.center;
          map3dRef.current.range = preset.camera.range;
          map3dRef.current.tilt = preset.camera.tilt;
          map3dRef.current.heading = preset.camera.heading;
        }
      } catch {
        // ignore
      }
    } else if (map2dRef.current) {
      map2dRef.current.panTo({ lat: preset.camera.center.lat, lng: preset.camera.center.lng });
      map2dRef.current.setTilt(preset.camera.tilt > 20 ? 45 : 0);
      map2dRef.current.setHeading(preset.camera.heading);
      map2dRef.current.setZoom(preset.camera.range < 600 ? 18 : 17);
    }
  };

  const toggleOrbit = () => {
    const map3d = map3dRef.current;
    if (!map3d) return;
    if (orbiting) {
      map3d.stopCameraAnimation?.();
      setOrbiting(false);
      return;
    }
    if (typeof map3d.flyCameraAround === "function") {
      setOrbiting(true);
      map3d.flyCameraAround({
        camera: { center: CRESTON_CENTER, range: 860, tilt: 60, heading: 0 },
        durationMillis: 28000,
        rounds: 1,
      });
    }
  };

  if (status === "missing-key") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#161412] p-8 text-center text-[#F7F2EA]">
        <div className="max-w-md border border-[#C4AD8A]/35 bg-[#221D1A] p-6">
          <Globe className="mx-auto h-9 w-9 text-[#C4AD8A]" />
          <h3 className="mt-3 font-display text-[24px] font-normal text-white">Google Earth 3D Not Configured</h3>
          <p className="mt-2 font-editorial-sans text-[12px] leading-relaxed text-[#D8D0C5]">
            Set <code className="bg-black/40 px-1.5 py-0.5 text-[#C4AD8A]">VITE_GOOGLE_MAPS_API_KEY</code> in Vercel
            Environment Variables (with Maps JavaScript API &amp; Map Tiles API enabled) to stream real Photorealistic 3D
            Khao Yai terrain.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#12100F]" data-testid="google-earth-3d-viewer">
      <div ref={hostRef} className="h-full w-full" />

      {/* Top-Left Real Estate GPS Badge */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded bg-[#161518]/85 px-3 py-1.5 text-[#F7F2EA] backdrop-blur">
        <Compass className="h-3.5 w-3.5 text-[#C4AD8A]" />
        <div>
          <p className="font-editorial-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4AD8A]">
            {status === "3d" ? "Google Earth Photorealistic 3D" : "Google Satellite 45°"} · The Creston Hill, Khao Yai
          </p>
          <p className="font-mono text-[9.5px] text-[#D8D0C5]">
            14°30&apos;22.86&quot;N · 101°23&apos;00.09&quot;E · Real Khao Yai Terrain
          </p>
        </div>
      </div>

      {/* Top-Right Controls */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleModeLabels}
          className={`rounded border px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.08em] backdrop-blur ${
            showLabels
              ? "border-[#C4AD8A] bg-[#C4AD8A] font-semibold text-[#161518]"
              : "border-white/20 bg-[#161518]/85 text-[#F7F2EA] hover:border-[#C4AD8A]"
          }`}
        >
          {showLabels ? "Labels ON" : "Clean Satellite"}
        </button>

        {status === "3d" && (
          <button
            type="button"
            onClick={toggleOrbit}
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.08em] backdrop-blur ${
              orbiting
                ? "border-red-400 bg-red-950/90 text-red-100"
                : "border-[#C4AD8A]/70 bg-[#161518]/85 text-[#C4AD8A] hover:bg-[#C4AD8A] hover:text-[#161518]"
            }`}
          >
            {orbiting ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{orbiting ? "Stop Orbit" : "360° Orbit"}</span>
          </button>
        )}

        <a
          href="https://earth.google.com/web/@14.50635,101.38336,380a,1200d,35y,342h,58t,0r"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded border border-white/20 bg-[#161518]/85 px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.08em] text-[#F7F2EA] backdrop-blur hover:border-[#C4AD8A]"
        >
          <span>Earth</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Loading Overlay */}
      {status === "loading" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#141210]/85 text-[#F7F2EA]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#C4AD8A]" />
          <span className="font-editorial-sans text-[12px] uppercase tracking-[0.14em]">
            Streaming Real Khao Yai 3D Tiles...
          </span>
        </div>
      )}

      {/* Error Overlay */}
      {status === "error" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#141210]/90 p-6 text-center text-[#F7F2EA]">
          <div className="max-w-md border border-red-400/40 bg-[#261614] p-5">
            <p className="font-editorial-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-red-200">
              Google Earth 3D Setup Required
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-[#E5DDD2]">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Bottom Cinematic Camera Flights */}
      {(status === "3d" || status === "2d") && (
        <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
          <div className="flex flex-wrap items-center justify-center gap-1 rounded border border-white/15 bg-[#161518]/85 p-1 backdrop-blur">
            {EARTH_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => flyToPreset(preset)}
                className={`rounded px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.08em] transition-colors ${
                  activePreset === preset.id
                    ? "bg-[#C4AD8A] font-semibold text-[#161518]"
                    : "text-[#E5DDD2] hover:bg-white/10"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
