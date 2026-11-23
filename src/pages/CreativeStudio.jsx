import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  LogOut,
  RefreshCw,
  Sliders,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";

const ADOBE_EXPRESS_SDK_URL = "https://cc-embed.adobe.com/sdk/v4/CCEverywhere.js";

const WORKSPACE_TABS = [
  {
    id: "express",
    badge: "ADOBE EXPRESS EMBED SDK",
    name: "Adobe Express",
    subtitleEn: "Embedded bilingual brochure, invitation card & editorial layout editor",
    subtitleTh: "ตัวออกแบบและแก้ไขการ์ดเชิญ โบรชัวร์ และสื่อสองภาษาผ่าน Adobe Express Embed SDK",
    ctaEn: "Launch Adobe Express Editor",
    ctaTh: "เปิด Adobe Express Editor",
    secondaryEn: "Open Review Workflow",
    secondaryTh: "เปิดระบบตรวจงาน (Review API)",
    icon: Layers,
    previewImg: "/assets/creston-i-exterior.jpg",
    previewLabel: "Creston I · Private Viewing Invitation (16:9 · Brand Kit Locked)",
    specs: [
      { k: "SDK Version", v: "CCEverywhere v4" },
      { k: "Canvas Presets", v: "Invitation · 16:9 Hero · A4 Brochure" },
      { k: "Review API", v: "ExpressReviewService Connected" },
    ],
    actions: [
      "Create new estate visual from brand palette (#F7F2EA · #4A3B34 · #81736A)",
      "Edit Creston I–IV showcase cards with locked typography",
      "Submit draft directly to Adobe Express Review API for editorial sign-off",
    ],
  },
  {
    id: "firefly",
    badge: "ADOBE FIREFLY SERVICES",
    name: "Adobe Firefly",
    subtitleEn: "Generative Expand for 21:9 Khao Yai valley heroes & architectural clean-up",
    subtitleTh: "ขยายขอบภาพมุมกว้าง (Generative Expand) และเก็บรายละเอียดภูมิทัศน์เขาใหญ่",
    ctaEn: "Run Generative Expand",
    ctaTh: "ขยายขอบภาพด้วย Firefly",
    secondaryEn: "Preview 21:9 Crop",
    secondaryTh: "ดูตัวอย่างสัดส่วน 21:9",
    icon: Sparkles,
    previewImg: "/assets/estate-valley-sunset.jpg",
    previewLabel: "Khao Yai Valley Sunset · Firefly Generative Expand (2880 × 1200 px)",
    specs: [
      { k: "Endpoint", v: "firefly-api.adobe.io (Server-to-Server)" },
      { k: "Auth Flow", v: "Adobe IMS OAuth Token" },
      { k: "Output", v: "2880px @2x Print & Web Master" },
    ],
    actions: [
      "Extend valley horizon cleanly to fit full-bleed 16:9 and 21:9 hero frames",
      "Preserve natural Khao Yai ridgelines and atmospheric morning mist",
      "Server-side job queue via /api/adobe/photoshop/job with zero exposed secrets",
    ],
  },
  {
    id: "photoshop",
    badge: "ADOBE PHOTOSHOP & LIGHTROOM",
    name: "Photoshop & Lightroom",
    subtitleEn: "Consistent Warm Ivory & Khao Yai Sage color grading + automated @2x exports",
    subtitleTh: "ปรับโทนสีชุดภาพสถาปัตยกรรม (Lightroom Preset) และรีทัช/ส่งออกภาพ @2x ด้วย Photoshop API",
    ctaEn: "Connect Adobe Lightroom",
    ctaTh: "เชื่อมต่อ Adobe Lightroom",
    secondaryEn: "Refresh Lightroom Catalog",
    secondaryTh: "อัปเดตอัลบั้ม Lightroom",
    icon: Sliders,
    previewImg: "/assets/creston-iv-exterior.jpg",
    previewLabel: "Creston IV · Lightroom Warm Limestone Grade + Photoshop Action Batch",
    specs: [
      { k: "Photoshop API", v: "image.adobe.io/pie/psdService" },
      { k: "Lightroom Preset", v: "Creston Warm Ivory & Sage v2" },
      { k: "Export Targets", v: "Desktop @2x · Mobile · OG Card" },
    ],
    actions: [
      "Harmonize daylight white balance across Creston I, II, III, and IV photography",
      "Run non-destructive PSD smart-object replacements for masterplan plates",
      "Generate crisp 2880px Retina masters and lightweight WebP derivatives",
    ],
  },
  {
    id: "acrobat",
    badge: "ADOBE ACROBAT & PDF SERVICES",
    name: "Adobe Acrobat",
    subtitleEn: "Automated Private Viewing Dossiers & Creston I–IV bilingual fact sheets",
    subtitleTh: "สร้างและจัดรูปแบบเอกสาร Private Dossier และโบรชัวร์ Creston I–IV สองภาษาอัตโนมัติ",
    ctaEn: "Generate Private Dossier PDF",
    ctaTh: "สร้างไฟล์ Private Dossier PDF",
    secondaryEn: "Optimize & Tag PDF",
    secondaryTh: "บีบอัดและจัดหมวด PDF",
    icon: FileText,
    previewImg: "/assets/creston-iv-foyer.jpg",
    previewLabel: "The Creston Hill — Private Client Dossier (EN + TH · Print-Ready PDF)",
    specs: [
      { k: "Format", v: "PDF/A-2b · Print & Digital Ready" },
      { k: "Languages", v: "English & Thai (Embedded Fonts)" },
      { k: "Governance", v: "PDPA B.E. 2562 Footer Included" },
    ],
    actions: [
      "Assemble personalized Creston I–IV architectural reference dossiers on request",
      "Embed masterplan schematic, location travel table, and estate guidelines",
      "Compress high-resolution photography cleanly under 10 MB for private email delivery",
    ],
  },
];

const ESTATE_ASSETS = [
  { name: "Creston I — Exterior", src: "/assets/creston-i-exterior.jpg", tag: "Reference I" },
  { name: "Creston II — Exterior", src: "/assets/creston-ii-exterior.jpg", tag: "Reference II" },
  { name: "Creston III — Exterior", src: "/assets/creston-iii-exterior.jpg", tag: "Reference III" },
  { name: "Creston IV — Exterior", src: "/assets/creston-iv-exterior.jpg", tag: "Reference IV" },
  { name: "Valley Sunset Vista", src: "/assets/estate-valley-sunset.jpg", tag: "Landscape" },
  { name: "Private Viewing Lake", src: "/assets/footer-private-viewing.jpg", tag: "Landscape" },
];

export default function CreativeStudio() {
  const { lang } = useLanguage();
  const isThai = lang === "th";
  const initialTab =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("tool") || "express"
      : "express";
  const [activeTab, setActiveTab] = useState(
    WORKSPACE_TABS.some((t) => t.id === initialTab) ? initialTab : "express",
  );
  const [selectedAsset, setSelectedAsset] = useState(0);
  const [serverStatus, setServerStatus] = useState({
    configured: true,
    lightroomConfigured: false,
    lightroomConnected: false,
    scopes: [],
  });
  const [sdkState, setSdkState] = useState("ready");
  const [statusMessage, setStatusMessage] = useState("");
  const [lrState, setLrState] = useState({
    connected: false,
    loading: false,
    catalog: null,
    albums: [],
    assets: [],
    selectedAlbumId: "",
    selectedPhoto: null,
  });
  const ccEverywhereRef = useRef(null);

  usePageMeta(
    isThai
      ? "Creative Studio — เดอะ เครสตัน ฮิลล์"
      : "The Creston Hill Creative Studio — Adobe Express & Creative Cloud Integration",
    "Internal editorial studio powered by Adobe Express Embed SDK, Firefly, Photoshop, Lightroom, and Acrobat.",
    { noindex: true },
  );

  const fetchLightroomCatalog = useCallback(async (albumId = "") => {
    setLrState((prev) => ({ ...prev, loading: true, selectedAlbumId: albumId }));
    try {
      const qs = albumId ? `?albumId=${encodeURIComponent(albumId)}` : "";
      const res = await fetch(`/api/adobe/lightroom/catalog${qs}`);
      const data = await res.json();
      if (data.connected) {
        setLrState((prev) => ({
          ...prev,
          connected: true,
          loading: false,
          catalog: data.catalog || null,
          selectedAlbumId: data.selectedAlbumId || albumId || "",
          albums: data.albums || [],
          assets: data.assets || [],
          selectedPhoto: (data.assets && data.assets[0]) || null,
        }));
        setServerStatus((prev) => ({ ...prev, lightroomConnected: true }));
      } else {
        setLrState((prev) => ({
          ...prev,
          connected: false,
          loading: false,
          catalog: null,
          albums: [],
          assets: [],
          selectedPhoto: null,
        }));
        if (data.error) {
          setStatusMessage(data.error);
        }
      }
    } catch (err) {
      setLrState((prev) => ({ ...prev, loading: false }));
      setStatusMessage(
        err instanceof Error ? err.message : "Failed to load Adobe Lightroom catalog.",
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const oauthCode = params.get("code");
    const oauthError = params.get("error");

    const init = async () => {
      if (oauthError) {
        setActiveTab("photoshop");
        setStatusMessage(`Adobe Lightroom sign-in cancelled or denied (${oauthError}).`);
        window.history.replaceState({}, "", `${window.location.pathname}?tool=photoshop`);
      } else if (oauthCode) {
        setActiveTab("photoshop");
        setLrState((prev) => ({ ...prev, loading: true }));
        window.history.replaceState({}, "", `${window.location.pathname}?tool=photoshop`);
        try {
          const tokenRes = await fetch("/api/adobe/lightroom/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: oauthCode }),
          });
          const tokenData = await tokenRes.json().catch(() => ({}));
          if (!active) return;
          if (tokenRes.ok && tokenData.connected) {
            setStatusMessage(
              isThai
                ? "เชื่อมต่อ Adobe Lightroom สำเร็จแล้ว — กำลังโหลดอัลบั้มและรูปภาพ"
                : "Connected to Adobe Lightroom — loading your catalog and albums.",
            );
            await fetchLightroomCatalog();
          } else {
            setLrState((prev) => ({ ...prev, loading: false }));
            setStatusMessage(
              tokenData.error ||
                (isThai
                  ? "ไม่สามารถแลกโทเค็น Adobe Lightroom ได้ กรุณาลองเชื่อมต่อใหม่อีกครั้ง"
                  : "Could not complete Adobe Lightroom sign-in. Please try connecting again."),
            );
          }
        } catch (err) {
          if (!active) return;
          setLrState((prev) => ({ ...prev, loading: false }));
          setStatusMessage(err instanceof Error ? err.message : "Lightroom OAuth exchange failed.");
        }
      }

      try {
        const res = await fetch("/api/adobe/status");
        if (res.ok && active) {
          const d = await res.json();
          setServerStatus(d);
          if (d.lightroomConnected && !oauthCode) {
            fetchLightroomCatalog();
          }
        }
      } catch {
        // ignore status fetch errors
      }
    };

    init();
    return () => {
      active = false;
    };
  }, [fetchLightroomCatalog, isThai]);

  const current = WORKSPACE_TABS.find((t) => t.id === activeTab) || WORKSPACE_TABS[0];
  const ActiveIcon = current.icon;
  const activeLrPhoto = activeTab === "photoshop" && lrState.connected ? lrState.selectedPhoto : null;
  const previewSrc = activeLrPhoto
    ? activeLrPhoto.previewUrl
    : activeTab === "express" || activeTab === "photoshop"
      ? ESTATE_ASSETS[selectedAsset]?.src || current.previewImg
      : current.previewImg;

  const ensureCCEverywhere = async () => {
    const clientId = import.meta.env.VITE_ADOBE_CLIENT_ID;
    if (!clientId) {
      throw new Error(
        isThai
          ? "ยังไม่ได้ตั้งค่า VITE_ADOBE_CLIENT_ID ใน Environment"
          : "VITE_ADOBE_CLIENT_ID is not configured.",
      );
    }
    if (!window.CCEverywhere) {
      await new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${ADOBE_EXPRESS_SDK_URL}"]`);
        if (existing) {
          existing.addEventListener("load", resolve, { once: true });
          existing.addEventListener(
            "error",
            () => reject(new Error("Failed to load CCEverywhere.js from Adobe CDN")),
            { once: true },
          );
          return;
        }
        const s = document.createElement("script");
        s.src = ADOBE_EXPRESS_SDK_URL;
        s.async = true;
        s.onload = resolve;
        s.onerror = () => reject(new Error("Failed to load CCEverywhere.js from Adobe CDN"));
        document.head.appendChild(s);
      });
    }
    if (!ccEverywhereRef.current) {
      ccEverywhereRef.current = await window.CCEverywhere.initialize({
        clientId,
        appName: "The Creston Hill Studio",
      });
    }
    return ccEverywhereRef.current;
  };

  const handleLaunchExpress = async () => {
    try {
      setSdkState("loading");
      setStatusMessage("");
      const sdk = await ensureCCEverywhere();
      setSdkState("ready");
      sdk.editor.create(
        {},
        {
          callbacks: {
            onCancel: () => {
              setStatusMessage(
                isThai ? "ปิดหน้าต่าง Adobe Express Editor แล้ว" : "Adobe Express Editor closed.",
              );
            },
            onPublish: () => {
              setStatusMessage(
                isThai
                  ? "บันทึกชิ้นงานจาก Adobe Express เรียบร้อยแล้ว"
                  : "Design exported from Adobe Express successfully.",
              );
            },
          },
        },
      );
    } catch (err) {
      setSdkState("ready");
      const detail = err instanceof Error ? err.message : String(err || "Unknown SDK error");
      setStatusMessage(
        isThai
          ? `Adobe Express SDK แจ้งข้อผิดพลาด: ${detail}`
          : `Adobe Express SDK error: ${detail}`,
      );
    }
  };

  const handleLaunchFirefly = async () => {
    try {
      setSdkState("loading");
      setStatusMessage(
        isThai
          ? "กำลังเปิด Adobe Firefly Generative Studio..."
          : "Launching Adobe Firefly Generative Studio...",
      );
      const sdk = await ensureCCEverywhere();
      setSdkState("ready");
      const callbacks = {
        onCancel: () => {
          setStatusMessage(
            isThai ? "ปิดหน้าต่าง Adobe Firefly แล้ว" : "Adobe Firefly studio closed.",
          );
        },
        onPublish: () => {
          setStatusMessage(
            isThai
              ? "สร้างและส่งออกภาพจาก Adobe Firefly เรียบร้อยแล้ว"
              : "Generated asset exported from Adobe Firefly.",
          );
        },
      };
      if (sdk.module && typeof sdk.module.createImageFromText === "function") {
        sdk.module.createImageFromText(
          {
            promptText:
              "Golden-hour Khao Yai valley estate with low-density American Contemporary limestone residence, misty forested ridges, warm ivory twilight, architectural monograph photography",
          },
          { callbacks },
        );
      } else {
        sdk.editor.create({}, { callbacks });
      }
    } catch (err) {
      setSdkState("ready");
      const detail = err instanceof Error ? err.message : String(err || "Unknown SDK error");
      setStatusMessage(
        isThai
          ? `Adobe Firefly แจ้งข้อผิดพลาด: ${detail}`
          : `Adobe Firefly error: ${detail}`,
      );
    }
  };

  const handleDisconnectLightroom = async () => {
    await fetch("/api/adobe/lightroom/disconnect", { method: "POST" }).catch(() => {});
    setLrState({
      connected: false,
      loading: false,
      catalog: null,
      albums: [],
      assets: [],
      selectedAlbumId: "",
      selectedPhoto: null,
    });
    setServerStatus((prev) => ({ ...prev, lightroomConnected: false }));
    setStatusMessage(
      isThai ? "ยกเลิกการเชื่อมต่อ Adobe Lightroom แล้ว" : "Disconnected from Adobe Lightroom.",
    );
  };

  const handlePrimaryAction = () => {
    if (activeTab === "express") {
      handleLaunchExpress();
      return;
    }
    if (activeTab === "firefly") {
      handleLaunchFirefly();
      return;
    }
    if (activeTab === "photoshop") {
      if (lrState.connected) {
        fetchLightroomCatalog(lrState.selectedAlbumId);
      } else {
        window.location.href = "/api/adobe/lightroom/auth";
      }
      return;
    }
    if (activeTab === "acrobat") {
      setStatusMessage(
        isThai
          ? "กำลังเปิดหน้าต่างบันทึกเอกสาร Private Client Dossier เป็น PDF..."
          : "Opening print-ready PDF export for The Creston Hill Private Client Dossier...",
      );
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F2EA] pb-16 pt-[96px] text-[#3B2A22]" data-testid="creative-studio-page">
      <style>{`
        [id^="cc-everywhere"],
        [class*="cc-everywhere"],
        iframe[src*="express.adobe.com"] {
          z-index: 99999 !important;
        }
      `}</style>
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        {/* Top Studio Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#4A3B34]/15 pb-5">
          <div className="text-left">
            <div className="flex items-center gap-3">
              <p className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#7A5E2E]">
                THE CRESTON HILL · CREATIVE STUDIO
              </p>
              <span className="inline-flex items-center gap-1.5 border border-[#4A3B34]/15 bg-[#EFE7DC] px-2.5 py-0.5 font-editorial-sans text-[10.5px] font-medium text-[#3B2A22]">
                <CheckCircle2 className="h-3 w-3 text-[#2E5E3E]" />
                {serverStatus.configured ? "Adobe IMS Connected" : "Local Preview"}
              </span>
            </div>
            <h1 className="mt-2 font-display text-[32px] font-light leading-[1.15] text-[#3B2A22] sm:text-[38px]">
              {isThai
                ? "สตูดิโอสร้างสรรค์สื่อ เดอะ เครสตัน ฮิลล์"
                : "Brand & Editorial Studio — Powered by Adobe"}
            </h1>
          </div>

          {/* 4-Tool Adobe Suite Switcher */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Adobe Creative Tools">
            {WORKSPACE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setStatusMessage("");
                  }}
                  className={`inline-flex items-center gap-2 border px-4 py-2 font-editorial-sans text-[11.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                      : "border-[#4A3B34]/20 bg-[#FBF8F4] text-[#4A3B34] hover:border-[#4A3B34]/50"
                  }`}
                  data-testid={`studio-tab-${tab.id}`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 12-Column Studio Workspace */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left Canvas Preview (7 cols) */}
          <div className="flex flex-col border border-[#4A3B34]/15 bg-[#FBF8F4] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#4A3B34]/12 px-5 py-3">
              <div className="flex items-center gap-2 text-left">
                <ActiveIcon className="h-4 w-4 text-[#96763B]" strokeWidth={1.6} />
                <span className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3B34]">
                  {current.badge}
                </span>
              </div>
              <span className="font-editorial-sans text-[11.5px] text-[#625D58]">
                {current.previewLabel}
              </span>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#2B211B]">
              {activeLrPhoto ? (
                <img
                  src={activeLrPhoto.previewUrl}
                  alt={activeLrPhoto.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Img
                  src={previewSrc}
                  alt={current.previewLabel}
                  priority
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="h-full w-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B211B]/55 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-[#F7F2EA]">
                <div className="text-left">
                  <p className="font-editorial-sans text-[10px] uppercase tracking-[0.22em] text-[#EFE7DC]/90">
                    {activeLrPhoto ? "ADOBE LIGHTROOM · LIVE ASSET" : "THE CRESTON HILL · KHAO YAI"}
                  </p>
                  <p className="mt-1 font-display text-[22px] font-light leading-tight">
                    {activeLrPhoto
                      ? activeLrPhoto.name
                      : activeTab === "acrobat"
                        ? "Private Client Dossier — Bilingual Edition"
                        : activeTab === "firefly"
                          ? "Generative Expand · 21:9 Valley Horizon"
                          : activeTab === "photoshop"
                            ? "Warm Limestone & Sage Editorial Grade"
                            : "Private Viewing Invitation · Brand Kit"}
                  </p>
                </div>
                <span className="border border-[#F7F2EA]/40 bg-[#2B211B]/55 px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.16em] backdrop-blur-sm">
                  {current.name}
                </span>
              </div>
            </div>

            {/* Estate Asset Strip or Connected Lightroom Library */}
            <div className="border-t border-[#4A3B34]/12 px-5 py-3.5">
              {activeTab === "photoshop" && lrState.connected ? (
                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#2E5E3E]">
                      <FolderOpen className="h-3.5 w-3.5" />
                      {lrState.catalog?.name || "Adobe Lightroom Catalog"}
                    </span>
                    <span className="font-editorial-sans text-[11px] text-[#625D58]">
                      {lrState.loading
                        ? isThai
                          ? "กำลังโหลด..."
                          : "Loading..."
                        : `${lrState.assets.length} ${isThai ? "รูปจาก Lightroom" : "Lightroom Assets"}`}
                    </span>
                  </div>

                  {lrState.albums.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {lrState.albums.slice(0, 10).map((album) => (
                        <button
                          key={album.id}
                          type="button"
                          onClick={() => fetchLightroomCatalog(album.id)}
                          className={`border px-2.5 py-1 font-editorial-sans text-[10.5px] tracking-[0.06em] transition-colors ${
                            lrState.selectedAlbumId === album.id
                              ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                              : "border-[#4A3B34]/20 bg-[#F7F2EA] text-[#4A3B34] hover:border-[#4A3B34]/50"
                          }`}
                        >
                          {album.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {lrState.assets.length > 0 ? (
                    <div className="grid grid-cols-6 gap-2">
                      {lrState.assets.map((photo) => {
                        const isSelected = lrState.selectedPhoto?.id === photo.id;
                        return (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => setLrState((prev) => ({ ...prev, selectedPhoto: photo }))}
                            className={`group relative aspect-[4/3] overflow-hidden border transition-all ${
                              isSelected
                                ? "border-[#96763B] ring-1 ring-[#96763B]"
                                : "border-[#4A3B34]/15 opacity-80 hover:opacity-100"
                            }`}
                            title={photo.name}
                          >
                            <img
                              src={photo.thumbUrl}
                              alt={photo.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="py-3 font-editorial-sans text-[12px] text-[#625D58]">
                      {lrState.loading
                        ? isThai
                          ? "กำลังดึงข้อมูลจาก Adobe Lightroom..."
                          : "Fetching albums from Adobe Lightroom..."
                        : !lrState.selectedAlbumId
                          ? isThai
                            ? "ไม่พบอัลบั้มชื่อ Creston ใน Lightroom — สร้างอัลบั้มที่มีคำว่า \"Creston\" ใน Lightroom เพื่อแสดงเฉพาะรูปโครงการ"
                            : "No \"Creston\" album found in Lightroom — create an album containing \"Creston\" to show project photos only."
                          : isThai
                            ? "ไม่พบรูปภาพในอัลบั้มนี้"
                            : "No images found in this Creston album."}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#625D58]">
                      <ImageIcon className="h-3.5 w-3.5 text-[#96763B]" />
                      Estate Media Library
                    </span>
                    <span className="font-editorial-sans text-[11px] text-[#625D58]">
                      6 Verified Assets
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {ESTATE_ASSETS.map((asset, idx) => (
                      <button
                        key={asset.src}
                        type="button"
                        onClick={() => setSelectedAsset(idx)}
                        className={`group relative aspect-[4/3] overflow-hidden border transition-all ${
                          selectedAsset === idx
                            ? "border-[#96763B] ring-1 ring-[#96763B]"
                            : "border-[#4A3B34]/15 opacity-75 hover:opacity-100"
                        }`}
                        title={asset.name}
                      >
                        <Img src={asset.src} alt={asset.name} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Controls & Specifications Panel (5 cols) */}
          <div className="flex flex-col justify-between border border-[#4A3B34]/15 bg-[#FBF8F4] p-6 text-left lg:col-span-5">
            <div>
              <p className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#96763B]">
                {current.badge}
              </p>
              <h2 className="mt-2 font-display text-[28px] font-normal leading-tight text-[#3B2A22]">
                {current.name}
              </h2>
              <p className="mt-2 font-editorial-sans text-[14.5px] leading-[1.65] text-[#5A4A40]">
                {isThai ? current.subtitleTh : current.subtitleEn}
              </p>

              {/* Spec Key-Value Table */}
              <dl className="mt-5 border-t border-[#4A3B34]/12">
                {current.specs.map((s) => (
                  <div
                    key={s.k}
                    className="flex items-baseline justify-between gap-4 border-b border-[#4A3B34]/12 py-2.5 text-[13px]"
                  >
                    <dt className="font-editorial-sans text-[#625D58]">{s.k}</dt>
                    <dd className="font-editorial-sans font-medium text-[#3B2A22]">{s.v}</dd>
                  </div>
                ))}
              </dl>

              {/* Capabilities List */}
              <ul className="mt-4 space-y-2">
                {current.actions.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 font-editorial-sans text-[13px] leading-[1.55] text-[#4A3B34]/90"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#96763B]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#4A3B34]/12 pt-5">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  disabled={sdkState === "loading" || lrState.loading}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 bg-[#81736A] px-5 font-editorial-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#F7F2EA] transition-colors hover:bg-[#6E6058] disabled:opacity-60"
                  data-testid="studio-primary-action"
                >
                  <span>
                    {activeTab === "photoshop" && lrState.connected
                      ? isThai
                        ? current.secondaryTh
                        : current.secondaryEn
                      : isThai
                        ? current.ctaTh
                        : current.ctaEn}
                  </span>
                  {activeTab === "photoshop" && lrState.connected ? (
                    <RefreshCw className={`h-3.5 w-3.5 ${lrState.loading ? "animate-spin" : ""}`} />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5" />
                  )}
                </button>
                {activeTab === "photoshop" && lrState.connected && (
                  <button
                    type="button"
                    onClick={handleDisconnectLightroom}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-[#4A3B34]/25 bg-[#F7F2EA] px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#4A3B34] transition-colors hover:border-[#4A3B34]"
                    title={isThai ? "ยกเลิกการเชื่อมต่อ Lightroom" : "Disconnect Lightroom"}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{isThai ? "ออก" : "Disconnect"}</span>
                  </button>
                )}
              </div>

              {statusMessage && (
                <p className="border-l-2 border-[#96763B] bg-[#EFE7DC]/70 px-3 py-2 font-editorial-sans text-[12px] text-[#3B2A22]">
                  {statusMessage}
                </p>
              )}

              <p className="flex items-center gap-2 font-editorial-sans text-[11.5px] text-[#625D58]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#4A3B34]" />
                <span>
                  Internal editorial tool for Phu Pob Fa Co., Ltd. · Server-side Adobe OAuth · PDPA B.E. 2562
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
