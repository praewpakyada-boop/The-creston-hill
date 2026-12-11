import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  MapPin,
} from "lucide-react";
import { CONTACT, RESIDENCES, ZONES } from "@/data/estate";

const INTEREST_OPTIONS = [
  { id: "visit", label: "Private Estate Viewing" },
  { id: "land", label: "Land Plot Consultation" },
  { id: "residence", label: "Residence Reference" },
];

/**
 * Stage 3 — Webflow Enterprise Editorial CMS, Residence Navigator & Private Client Portal.
 */
export default function WebflowPortalPanel({
  onJumpPage,
  onOpenStage,
  onOpenGallery,
  onPreviewPortalUrl,
  showToast,
}) {
  const [interest, setInterest] = useState("visit");
  const [zoneKey, setZoneKey] = useState("a");
  const [residenceSlug, setResidenceSlug] = useState("");
  const [portalLang, setPortalLang] = useState("en");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const selectedZone = ZONES.find((z) => z.key === zoneKey) || ZONES[0];

  const portalPath = useMemo(() => {
    const base = portalLang === "th" ? "/th/enquiry" : "/enquiry";
    const params = new URLSearchParams();
    params.set("interest", interest);
    if (interest === "land" && selectedZone) {
      params.set("zone", selectedZone.label);
    }
    if (residenceSlug) {
      params.set("residence", residenceSlug);
    }
    return `${base}?${params.toString()}`;
  }, [portalLang, interest, selectedZone, residenceSlug]);

  const fullPortalUrl = useMemo(() => {
    if (typeof window === "undefined") return portalPath;
    return `${window.location.origin}${portalPath}`;
  }, [portalPath]);

  const copyText = async (val, msg) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast?.(msg);
    } catch {
      showToast?.("Copied!", "ok");
    }
  };

  return (
    <div className="space-y-4">
      {/* 3-Stage Free Pipeline Switcher */}
      <div className="border border-[#4A3B34] bg-[#4A3B34] p-3 text-[#F7F2EA]">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#C4AD8A]">
          <Globe className="h-3.5 w-3.5" />
          <span>Webflow Enterprise &amp; Private Portal ($0)</span>
        </div>
        <p className="mt-1 font-display text-[19px] leading-tight">3-Stage Estate Production Suite</p>
        <div className="mt-2.5 grid grid-cols-1 gap-1.5">
          <button
            type="button"
            onClick={() => onOpenStage("stage1-interior")}
            className="flex items-center justify-between border border-white/15 bg-[#3B2E28] px-2.5 py-1.5 text-left text-[10.5px] text-[#F7F2EA] hover:border-[#C4AD8A]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Box className="h-3.5 w-3.5 text-[#C4AD8A]" />
              <span>Stage 1 · 3D Stills, 360° &amp; Flythrough</span>
            </span>
            <span className="text-[9.5px] text-[#C4AD8A]">Open →</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenStage("stage2-masterplan")}
            className="flex items-center justify-between border border-white/15 bg-[#3B2E28] px-2.5 py-1.5 text-left text-[10.5px] text-[#F7F2EA] hover:border-[#C4AD8A]"
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#C4AD8A]" />
              <span>Stage 2 · Interactive 3D Hillside Map</span>
            </span>
            <span className="text-[9.5px] text-[#C4AD8A]">Open →</span>
          </button>
        </div>
      </div>

      {/* Private Viewing Portal Generator */}
      <div className="border border-[#D8D0C5] bg-white p-3">
        <p className="mb-2 flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Calendar className="h-3.5 w-3.5 text-[#81736A]" />
          Private Viewing &amp; Booking Invite
        </p>

        <div className="space-y-2.5 text-[11px]">
          <div className="grid grid-cols-3 gap-1">
            {INTEREST_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setInterest(opt.id)}
                className={`border px-1.5 py-1.5 text-center text-[10px] ${
                  interest === opt.id
                    ? "border-[#4A3B34] bg-[#4A3B34] font-medium text-[#F7F2EA]"
                    : "border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34]"
                }`}
              >
                {opt.label.split(" ")[0]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-0.5 block text-[9.5px] uppercase tracking-[0.1em] text-[#625D58]">
                Zone Focus
              </label>
              <select
                value={zoneKey}
                onChange={(e) => setZoneKey(e.target.value)}
                className="h-7 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-1.5 text-[11px] text-[#4A3B34]"
              >
                {ZONES.map((z) => (
                  <option key={z.key} value={z.key}>
                    Zone {z.label} ({z.range})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-0.5 block text-[9.5px] uppercase tracking-[0.1em] text-[#625D58]">
                Residence Ref
              </label>
              <select
                value={residenceSlug}
                onChange={(e) => setResidenceSlug(e.target.value)}
                className="h-7 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-1.5 text-[11px] text-[#4A3B34]"
              >
                <option value="">Any Reference</option>
                {RESIDENCES.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    Creston {r.roman} ({r.area} sqm)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.1em] text-[#625D58]">Portal Language</span>
            <div className="flex border border-[#D8D0C5]">
              {["en", "th"].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setPortalLang(l)}
                  className={`px-2 py-0.5 text-[10px] uppercase ${
                    portalLang === l ? "bg-[#4A3B34] text-[#F7F2EA]" : "bg-[#F7F2EA] text-[#4A3B34]"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#D8D0C5] bg-[#F7F2EA] p-2 font-mono text-[10px] text-[#4A3B34] break-all">
            {portalPath}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={async () => {
                await copyText(fullPortalUrl, "Copied Private Viewing Invite URL!");
                setCopiedUrl(true);
                window.setTimeout(() => setCopiedUrl(false), 1800);
              }}
              className="inline-flex items-center justify-center gap-1 bg-[#4A3B34] px-2 py-1.5 text-[10px] uppercase tracking-[0.1em] text-[#F7F2EA] hover:bg-[#5D4B43]"
            >
              {copiedUrl ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedUrl ? "Copied" : "Copy Invite"}</span>
            </button>
            <button
              type="button"
              onClick={() => onPreviewPortalUrl(portalPath, portalLang)}
              className="inline-flex items-center justify-center gap-1 border border-[#4A3B34] bg-white px-2 py-1.5 text-[10px] uppercase tracking-[0.1em] text-[#4A3B34] hover:bg-[#EFE7DC]"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Open in Canvas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Residence Collection CMS Switcher */}
      <div className="border-t border-[#D8D0C5] pt-3">
        <p className="mb-2 flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          <Layers className="h-3.5 w-3.5 text-[#81736A]" />
          Residence Collections &amp; Galleries
        </p>
        <div className="space-y-1.5">
          {RESIDENCES.map((res) => (
            <div
              key={res.slug}
              className="flex items-center justify-between gap-2 border border-[#D8D0C5] bg-white p-2"
            >
              <div className="min-w-0">
                <p className="font-editorial-sans text-[11.5px] font-medium text-[#4A3B34]">
                  Creston {res.roman}
                </p>
                <p className="text-[10px] text-[#625D58]">
                  Code {res.code} · {res.area} sqm · {res.storeys} storey(s)
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => onJumpPage(res.slug)}
                  className="border border-[#D8D0C5] px-2 py-1 text-[9.5px] uppercase tracking-[0.08em] text-[#4A3B34] hover:border-[#4A3B34]"
                >
                  Page
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGallery(`${res.slug}.gallery`)}
                  className="border border-[#4A3B34] bg-[#EFE7DC] px-2 py-1 text-[9.5px] uppercase tracking-[0.08em] text-[#4A3B34] hover:bg-[#C4AD8A]"
                >
                  Gallery
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Private Dossier & Verified Concierge Quick Tools */}
      <div className="border border-[#D8D0C5] bg-[#EFE7DC]/70 p-3 text-[11px] text-[#4A3B34]">
        <p className="font-editorial-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#625D58]">
          Private Dossier &amp; Concierge
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Link
            to="/studio?tool=acrobat"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 border border-[#4A3B34] bg-white px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA]"
          >
            <FileText className="h-3 w-3" />
            <span>Dossier PDF Studio</span>
          </Link>
          <button
            type="button"
            onClick={() => copyText(CONTACT.phone, `Copied Concierge Phone: ${CONTACT.phone}`)}
            className="inline-flex items-center gap-1 border border-[#D8D0C5] bg-white px-2 py-1 text-[10px] text-[#4A3B34] hover:border-[#4A3B34]"
          >
            <Copy className="h-3 w-3" />
            <span>{CONTACT.phone}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
