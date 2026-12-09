import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Crosshair,
  ExternalLink,
  Eye,
  Film,
  History,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Lock,
  LogOut,
  Pencil,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PrimaryLogo } from "@/components/Logo";
import {
  GALLERIES_BY_ID,
  MEDIA_GALLERIES,
  MEDIA_PAGES,
  MEDIA_SLOTS,
  SLOTS_BY_ID,
} from "@/data/mediaSlots";
import { uploadMediaFile } from "@/lib/mediaUploader";

function formatBytes(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function AdminMedia() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Auth & workspace state
  const [authState, setAuthState] = useState({ loading: true, authenticated: false, user: null, authConfigured: true, storageMode: "vercel-blob", storageAccess: "private" });
  const [loginEmail, setLoginEmail] = useState("owner@crestonhill.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [adminData, setAdminData] = useState(null);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState("pages"); // pages | library | revisions | audit
  const [selectedPageId, setSelectedPageId] = useState("home");
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [selectedGalleryId, setSelectedGalleryId] = useState(null);

  // Toast / banner feedback
  const [statusNotice, setStatusNotice] = useState(null); // { type: 'ok' | 'err', text }
  const [uploadingStatus, setUploadingStatus] = useState("");
  const [publishNote, setPublishNote] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  // Library filters
  const [libQuery, setLibQuery] = useState("");
  const [libKind, setLibKind] = useState("all"); // all | image | video | unused

  // Slot editor local form state
  const [slotForm, setSlotForm] = useState(null);
  const [focalTarget, setFocalTarget] = useState("desktop"); // desktop | mobile
  const [pickerOpen, setPickerOpen] = useState(false); // false | 'main' | 'poster' | 'thOverride' | 'galleryAdd'

  // Gallery editor local state
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryEmpty, setGalleryEmpty] = useState(false);
  const [dragIdx, setDragIdx] = useState(null);

  const fileInputRef = useRef(null);
  const bulkInputRef = useRef(null);

  const notify = useCallback((type, text) => {
    setStatusNotice({ type, text });
    window.clearTimeout(window.__chAdminNoticeTimer);
    window.__chAdminNoticeTimer = window.setTimeout(() => setStatusNotice(null), 5000);
  }, []);

  const loadAdminWorkspace = useCallback(async () => {
    setLoadingAdmin(true);
    try {
      const res = await fetch("/api/media/state?mode=admin", { credentials: "include" });
      if (res.status === 401) {
        setAuthState((s) => ({ ...s, authenticated: false, user: null }));
        setAdminData(null);
        return;
      }
      if (res.ok) {
        const d = await res.json();
        setAdminData(d);
      }
    } catch {
      notify("err", "Unable to reach Media Manager API.");
    } finally {
      setLoadingAdmin(false);
    }
  }, [notify]);

  useEffect(() => {
    document.title = "Private Media Manager — The Creston Hill";
    fetch("/api/media/auth", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        setAuthState({
          loading: false,
          authenticated: Boolean(d.authenticated),
          user: d.user || null,
          authConfigured: d.authConfigured !== false,
          storageMode: d.storageMode || "vercel-blob",
          storageAccess: d.storageAccess || "private",
        });
        if (d.authenticated) {
          loadAdminWorkspace();
        }
      })
      .catch(() => {
        setAuthState((s) => ({ ...s, loading: false, authenticated: false }));
      });
  }, [loadAdminWorkspace]);

  // Honor deep links from Visual Editing Mode (?slot=home.hero.media or ?gallery=lifestyles.gallery)
  useEffect(() => {
    if (!adminData) return;
    const slotParam = searchParams.get("slot");
    const galParam = searchParams.get("gallery");
    if (slotParam && SLOTS_BY_ID[slotParam]) {
      setSelectedPageId(SLOTS_BY_ID[slotParam].page);
      setSelectedSlotId(slotParam);
      setSelectedGalleryId(null);
      setActiveTab("pages");
    } else if (galParam && GALLERIES_BY_ID[galParam]) {
      setSelectedPageId(GALLERIES_BY_ID[galParam].page);
      setSelectedGalleryId(galParam);
      setSelectedSlotId(null);
      setActiveTab("pages");
    }
  }, [adminData, searchParams]);

  // Populate Slot Editor form whenever selectedSlotId or draft changes
  useEffect(() => {
    if (!selectedSlotId || !adminData) {
      setSlotForm(null);
      return;
    }
    const def = SLOTS_BY_ID[selectedSlotId];
    const draftSlot = adminData.draft?.slots?.[selectedSlotId];
    setSlotForm({
      slotId: selectedSlotId,
      empty: Boolean(draftSlot?.empty),
      assetId: draftSlot?.assetId || null,
      posterAssetId: draftSlot?.posterAssetId || null,
      desktopFocal: draftSlot?.desktopFocal || def?.defaultFocal || { x: 50, y: 50 },
      mobileFocal: draftSlot?.mobileFocal || draftSlot?.desktopFocal || def?.defaultFocal || { x: 50, y: 50 },
      zoom: Number(draftSlot?.crop?.zoom || 1),
      altEn: draftSlot?.alt?.en ?? def?.defaultAlt?.en ?? "",
      altTh: draftSlot?.alt?.th ?? def?.defaultAlt?.th ?? "",
      captionEn: draftSlot?.caption?.en ?? "",
      captionTh: draftSlot?.caption?.th ?? "",
      thOverrideAssetId: draftSlot?.langOverrides?.th?.assetId || null,
      useLangOverride: Boolean(draftSlot?.langOverrides?.th?.assetId),
    });
    setFocalTarget("desktop");
  }, [selectedSlotId, adminData]);

  // Populate Gallery Editor whenever selectedGalleryId or draft changes
  useEffect(() => {
    if (!selectedGalleryId || !adminData) return;
    const def = GALLERIES_BY_ID[selectedGalleryId];
    const draftGal = adminData.draft?.galleries?.[selectedGalleryId];
    if (draftGal) {
      setGalleryEmpty(Boolean(draftGal.empty));
      setGalleryItems(draftGal.items || []);
    } else {
      setGalleryEmpty(false);
      setGalleryItems(def?.defaultItems || []);
    }
  }, [selectedGalleryId, adminData]);

  const assetsById = useMemo(() => {
    const map = {};
    for (const a of adminData?.library || []) map[a.id] = a;
    return map;
  }, [adminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/media/auth", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: loginEmail, password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || "Sign-in failed.");
        return;
      }
      setLoginPassword("");
      setAuthState((s) => ({ ...s, authenticated: true, user: data.user }));
      await loadAdminWorkspace();
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/media/auth", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    sessionStorage.removeItem("ch_visual_edit");
    sessionStorage.removeItem("ch_preview_draft");
    setAuthState((s) => ({ ...s, authenticated: false, user: null }));
    setAdminData(null);
  };

  const postStateAction = async (payload, okMsg) => {
    setBusyAction(true);
    try {
      const res = await fetch("/api/media/state", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify("err", data.error || "Action failed.");
        return false;
      }
      await loadAdminWorkspace();
      if (okMsg) notify("ok", okMsg);
      return true;
    } finally {
      setBusyAction(false);
    }
  };

  const handleUploadFiles = async (fileList, { assignToCurrentSlot = false, appendToCurrentGallery = false } = {}) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setBusyAction(true);
    const uploadedAssets = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        setUploadingStatus(`Uploading ${i + 1}/${files.length}: ${f.name}…`);
        const asset = await uploadMediaFile(f, {
          storageMode: authState.storageMode,
          storageAccess: authState.storageAccess,
          onStatus: (s) => setUploadingStatus(`${i + 1}/${files.length} · ${f.name}: ${s}`),
        });
        uploadedAssets.push(asset);
      }

      if (assignToCurrentSlot && selectedSlotId && uploadedAssets[0]) {
        const first = uploadedAssets[0];
        await postStateAction(
          {
            action: "update_slot",
            slotId: selectedSlotId,
            empty: false,
            assetId: first.id,
            posterAssetId: slotForm?.posterAssetId || null,
            desktopFocal: slotForm?.desktopFocal || { x: 50, y: 50 },
            mobileFocal: slotForm?.mobileFocal || { x: 50, y: 50 },
            crop: slotForm?.zoom > 1.01 ? { zoom: slotForm.zoom } : null,
            alt: { en: slotForm?.altEn || "", th: slotForm?.altTh || "" },
            caption: { en: slotForm?.captionEn || "", th: slotForm?.captionTh || "" },
          },
          `Uploaded ${first.filename} and assigned to ${selectedSlotId} (Draft).`,
        );
      } else if (appendToCurrentGallery && selectedGalleryId && uploadedAssets.length) {
        const nextItems = [
          ...galleryItems,
          ...uploadedAssets.map((a) => ({
            id: `gi-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            assetId: a.id,
            category: "landscape",
            desktopFocal: { x: 50, y: 50 },
            alt: a.defaultAlt || { en: a.filename, th: a.filename },
            caption: a.defaultCaption || { en: "", th: "" },
          })),
        ];
        await postStateAction(
          { action: "update_gallery", galleryId: selectedGalleryId, empty: false, items: nextItems },
          `Added ${uploadedAssets.length} item(s) to gallery (Draft).`,
        );
      } else {
        await loadAdminWorkspace();
        notify("ok", `Uploaded ${uploadedAssets.length} file(s) to protected Media Library.`);
      }
    } catch (err) {
      notify("err", err?.message || "Upload failed.");
    } finally {
      setUploadingStatus("");
      setBusyAction(false);
    }
  };

  const handleSaveSlot = async () => {
    if (!slotForm) return;
    await postStateAction(
      {
        action: "update_slot",
        slotId: slotForm.slotId,
        empty: slotForm.empty,
        assetId: slotForm.empty ? null : slotForm.assetId,
        posterAssetId: slotForm.empty ? null : slotForm.posterAssetId,
        desktopFocal: slotForm.desktopFocal,
        mobileFocal: slotForm.mobileFocal,
        crop: slotForm.zoom > 1.01 ? { zoom: Number(slotForm.zoom.toFixed(2)) } : null,
        alt: { en: slotForm.altEn, th: slotForm.altTh },
        caption: { en: slotForm.captionEn, th: slotForm.captionTh },
        langOverrides:
          slotForm.useLangOverride && slotForm.thOverrideAssetId
            ? { th: { assetId: slotForm.thOverrideAssetId } }
            : undefined,
      },
      `Saved ${slotForm.slotId} to Draft.`,
    );
  };

  const handleClearSlot = async () => {
    if (!slotForm) return;
    await postStateAction(
      { action: "update_slot", slotId: slotForm.slotId, empty: true, assetId: null },
      `Cleared ${slotForm.slotId} (Empty State saved to Draft).`,
    );
  };

  const handleResetSlot = async () => {
    if (!slotForm) return;
    await postStateAction(
      { action: "update_slot", slotId: slotForm.slotId, resetToDefault: true },
      `Restored ${slotForm.slotId} to approved baseline media (Draft).`,
    );
  };

  const handleSaveGallery = async (nextItems = galleryItems, nextEmpty = galleryEmpty) => {
    if (!selectedGalleryId) return;
    await postStateAction(
      { action: "update_gallery", galleryId: selectedGalleryId, empty: nextEmpty, items: nextEmpty ? [] : nextItems },
      `Saved gallery ${selectedGalleryId} to Draft.`,
    );
  };

  const moveGalleryItem = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= galleryItems.length || fromIdx === toIdx) return;
    const copy = [...galleryItems];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setGalleryItems(copy);
  };

  const pageSlots = useMemo(() => MEDIA_SLOTS.filter((s) => s.page === selectedPageId), [selectedPageId]);
  const pageGalleries = useMemo(() => MEDIA_GALLERIES.filter((g) => g.page === selectedPageId), [selectedPageId]);
  const selectedPageObj = useMemo(() => MEDIA_PAGES.find((p) => p.id === selectedPageId) || MEDIA_PAGES[0], [selectedPageId]);

  const filteredLibrary = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return (adminData?.library || []).filter((a) => {
      if (libKind === "image" && a.kind !== "image") return false;
      if (libKind === "video" && a.kind !== "video") return false;
      if (libKind === "unused" && ((a.usage?.publishedSlots?.length || 0) > 0 || (a.usage?.draftSlots?.length || 0) > 0)) return false;
      if (!q) return true;
      const hay = `${a.filename} ${a.id} ${a.defaultAlt?.en || ""} ${a.defaultAlt?.th || ""} ${(a.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [adminData, libQuery, libKind]);

  // ── LOADING ─────────────────────────────────────────────────────────────────
  if (authState.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F2EA] text-[#4A3B34]">
        <p className="font-editorial-sans text-[12px] uppercase tracking-[0.22em] text-[#625D58]">
          Verifying administrator session…
        </p>
      </div>
    );
  }

  // ── PROTECTED OWNER LOGIN SCREEN ────────────────────────────────────────────
  if (!authState.authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F2EA] px-6 py-16 text-[#4A3B34]" data-testid="admin-media-login">
        <div className="w-full max-w-[440px] border border-[#D8D0C5] bg-[#EFE7DC] p-10 text-left shadow-[0_24px_48px_-20px_rgba(74,59,52,0.12)]">
          <div className="flex flex-col items-center text-center">
            <PrimaryLogo dark={false} className="h-[52px] w-auto" />
            <p className="mt-5 font-editorial-sans text-[10.5px] uppercase tracking-[0.24em] text-[#625D58]">
              PRIVATE MEDIA MANAGER · PROTECTED ACCESS
            </p>
            <h1 className="mt-3 font-display text-[30px] font-light text-[#4A3B34]">
              Owner Administration
            </h1>
          </div>

          {!authState.authConfigured && (
            <div className="mt-6 border border-[#B42318]/40 bg-[#F7F2EA] p-4 text-[13px] leading-relaxed text-[#4A3B34]">
              Server authentication environment variables (<code>MEDIA_ADMIN_PASSWORD</code> and <code>MEDIA_SESSION_SECRET</code>) are not configured on this deployment.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label htmlFor="admin-email" className="block font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#625D58]">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-2 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-4 py-3 font-editorial-sans text-[14px] text-[#4A3B34] focus:border-[#4A3B34] focus:outline-none"
                data-testid="admin-email-input"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#625D58]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter owner passcode"
                className="mt-2 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-4 py-3 font-editorial-sans text-[14px] text-[#4A3B34] focus:border-[#4A3B34] focus:outline-none"
                data-testid="admin-password-input"
              />
            </div>

            {loginError && (
              <p role="alert" className="font-editorial-sans text-[13px] text-[#B42318]" data-testid="admin-login-error">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !authState.authConfigured}
              className="flex w-full items-center justify-center gap-2 border border-[#4A3B34] bg-[#4A3B34] px-6 py-3.5 font-editorial-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43] disabled:opacity-50"
              data-testid="admin-login-submit"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loggingIn ? "Authenticating…" : "Sign In"}</span>
            </button>
          </form>

          <div className="mt-7 flex items-center justify-between border-t border-[#D8D0C5] pt-5 text-[12px] text-[#625D58]">
            <Link to="/" className="underline underline-offset-4 hover:text-[#4A3B34]">
              ← Return to Public Website
            </Link>
            <span className="uppercase tracking-[0.14em] text-[10px]">{authState.storageMode}</span>
          </div>
        </div>
      </div>
    );
  }

  // ── AUTHENTICATED PRIVATE MEDIA MANAGER ─────────────────────────────────────
  const hasDraftChanges = Boolean(adminData?.draft?.hasUnpublishedChanges);

  const getSlotPreviewSrc = (slotDef) => {
    const draftAssign = adminData?.draft?.slots?.[slotDef.id];
    if (draftAssign?.empty) return { empty: true, src: null, kind: slotDef.defaultKind, status: "Empty" };
    if (draftAssign?.assetId && assetsById[draftAssign.assetId]) {
      const a = assetsById[draftAssign.assetId];
      const pubAssign = adminData?.published?.slots?.[slotDef.id];
      const isPub = pubAssign?.assetId === draftAssign.assetId && !pubAssign?.empty;
      return {
        empty: false,
        src: a.kind === "video" ? a.posterUrl || a.displayUrl : a.thumbUrl || a.displayUrl,
        videoUrl: a.kind === "video" ? a.displayUrl : null,
        kind: a.kind,
        status: isPub ? "Published Custom" : "Draft Modified",
      };
    }
    return {
      empty: false,
      src: slotDef.defaultKind === "video" ? slotDef.defaultPoster || slotDef.defaultSrc : slotDef.defaultSrc,
      kind: slotDef.defaultKind,
      status: draftAssign ? "Draft Adjusted" : "Approved Baseline",
    };
  };

  const activeSlotDef = selectedSlotId ? SLOTS_BY_ID[selectedSlotId] : null;
  const activeSlotAsset = slotForm?.assetId ? assetsById[slotForm.assetId] : null;
  const activeSlotPreviewUrl =
    slotForm?.empty
      ? null
      : activeSlotAsset
        ? activeSlotAsset.kind === "video"
          ? activeSlotAsset.posterUrl || activeSlotAsset.displayUrl
          : activeSlotAsset.desktopUrl || activeSlotAsset.displayUrl
        : activeSlotDef?.defaultKind === "video"
          ? activeSlotDef.defaultPoster || activeSlotDef.defaultSrc
          : activeSlotDef?.defaultSrc;

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#4A3B34]" data-testid="admin-media-workspace">
      {/* Top Corporate Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#D8D0C5] bg-[#4A3B34] text-[#F7F2EA]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-5">
            <Link to="/" className="shrink-0">
              <PrimaryLogo dark className="h-[36px] w-auto" />
            </Link>
            <span aria-hidden="true" className="h-7 w-px bg-[#F7F2EA]/25" />
            <div className="text-left">
              <p className="font-editorial-sans text-[10px] uppercase tracking-[0.22em] text-[#C4AD8A]">
                PRIVATE MEDIA MANAGER · CANDIDATE B
              </p>
              <p className="font-display text-[19px] font-light leading-tight text-[#F7F2EA]">
                Editorial Asset & Publishing Studio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 border border-[#F7F2EA]/25 px-3 py-1.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#EFE7DC]"
              data-testid="admin-storage-badge"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#C4AD8A]" aria-hidden="true" />
              <span>{authState.storageMode === "vercel-blob" ? `Vercel Blob (${authState.storageAccess})` : authState.storageMode}</span>
            </span>

            <Link
              to={`${selectedPageObj.route}?editMedia=1`}
              onClick={() => {
                sessionStorage.setItem("ch_visual_edit", "1");
                sessionStorage.setItem("ch_preview_draft", "1");
              }}
              className="inline-flex items-center gap-1.5 border border-[#C4AD8A] px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.15em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43]"
              data-testid="admin-visual-edit-link"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Visual Edit Mode</span>
            </Link>

            <Link
              to={`${selectedPageObj.route}?previewMedia=draft`}
              onClick={() => {
                sessionStorage.removeItem("ch_visual_edit");
                sessionStorage.setItem("ch_preview_draft", "1");
              }}
              className="inline-flex items-center gap-1.5 border border-[#F7F2EA]/35 px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.15em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43]"
              data-testid="admin-preview-draft-link"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview Draft</span>
            </Link>

            {hasDraftChanges && (
              <button
                type="button"
                disabled={busyAction}
                onClick={() => postStateAction({ action: "discard_draft" }, "Discarded draft changes.")}
                className="inline-flex items-center gap-1.5 border border-[#F7F2EA]/30 px-3 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#F7F2EA]/85 hover:bg-[#5D4B43]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discard</span>
              </button>
            )}

            <button
              type="button"
              disabled={busyAction || adminData?.productionHold !== false}
              title={adminData?.productionHold !== false ? "Production HOLD: live publishing is locked until approved." : undefined}
              onClick={() =>
                postStateAction(
                  { action: "publish", note: publishNote || `Published updates (${selectedPageObj.labelEn})` },
                  "Published approved media changes to live site.",
                ).then((ok) => ok && setPublishNote(""))
              }
              className={`inline-flex items-center gap-1.5 border px-4 py-2 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors disabled:opacity-50 ${
                hasDraftChanges
                  ? "border-[#C4AD8A] bg-[#C4AD8A] text-[#4A3B34] hover:bg-[#F7F2EA]"
                  : "border-[#F7F2EA]/40 bg-[#5D4B43] text-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#4A3B34]"
              }`}
              data-testid="admin-publish-button"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {adminData?.productionHold !== false
                  ? "Publish (HOLD)"
                  : hasDraftChanges
                    ? "Publish Draft Changes"
                    : "Publish"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#F7F2EA]/75 hover:text-[#F7F2EA]"
              title={`Sign out (${authState.user?.email})`}
              data-testid="admin-logout-button"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs & Status Ribbon */}
        <div className="border-t border-[#F7F2EA]/12 bg-[#5D4B43]/60">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-6">
            <nav className="flex items-center gap-1" aria-label="Media Manager sections">
              {[
                { id: "pages", label: "Pages & Slots", icon: Layers },
                { id: "library", label: `Media Library (${adminData?.library?.length || 0})`, icon: ImageIcon },
                { id: "revisions", label: `Revisions (${adminData?.revisions?.length || 0})`, icon: History },
                { id: "audit", label: "Audit Trail", icon: Clock },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    data-testid={`admin-tab-${tab.id}`}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 font-editorial-sans text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? "border-[#C4AD8A] text-[#F7F2EA]"
                        : "border-transparent text-[#F7F2EA]/72 hover:text-[#F7F2EA]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 py-2 text-[11.5px] text-[#EFE7DC]">
              <span>
                Live Rev: <strong className="font-mono text-[#C4AD8A]">{adminData?.published?.revisionId || "baseline"}</strong>
              </span>
              {hasDraftChanges ? (
                <span className="bg-[#C4AD8A] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#4A3B34]" data-testid="admin-draft-badge">
                  Unpublished Draft
                </span>
              ) : (
                <span className="border border-[#F7F2EA]/30 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#EFE7DC]">
                  Synced
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Live Status / Upload Notice */}
      {(statusNotice || uploadingStatus) && (
        <div
          role="status"
          className={`border-b px-6 py-3 font-editorial-sans text-[13px] ${
            statusNotice?.type === "err"
              ? "border-[#B42318]/30 bg-[#B42318]/10 text-[#B42318]"
              : "border-[#C4AD8A] bg-[#EFE7DC] text-[#4A3B34]"
          }`}
          data-testid="admin-status-banner"
        >
          <div className="mx-auto flex max-w-[1600px] items-center justify-between">
            <span>{uploadingStatus || statusNotice?.text}</span>
            {!uploadingStatus && (
              <button type="button" onClick={() => setStatusNotice(null)} aria-label="Dismiss">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <main className="mx-auto max-w-[1600px] px-6 py-8">
        {loadingAdmin && !adminData ? (
          <p className="py-16 text-center font-editorial-sans text-[13px] uppercase tracking-[0.2em] text-[#625D58]">
            Loading persistent media catalog…
          </p>
        ) : activeTab === "pages" ? (
          /* ── TAB 1: PAGE SELECTOR + VISUAL SLOT OVERVIEW + INSPECTOR ───────── */
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Sidebar: Page Selector */}
            <aside className="lg:col-span-3">
              <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.22em] text-[#625D58]">
                WEBSITE PAGES (EN / TH SYNCED)
              </p>
              <ul className="mt-3 divide-y divide-[#D8D0C5] border border-[#D8D0C5] bg-[#EFE7DC]">
                {MEDIA_PAGES.map((pg) => {
                  const sCount = MEDIA_SLOTS.filter((s) => s.page === pg.id).length;
                  const gCount = MEDIA_GALLERIES.filter((g) => g.page === pg.id).length;
                  const active = pg.id === selectedPageId;
                  return (
                    <li key={pg.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPageId(pg.id);
                          setSelectedSlotId(null);
                          setSelectedGalleryId(null);
                          setSearchParams({});
                        }}
                        data-testid={`admin-page-${pg.id}`}
                        className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                          active
                            ? "bg-[#4A3B34] text-[#F7F2EA]"
                            : "text-[#4A3B34] hover:bg-[#F7F2EA]"
                        }`}
                      >
                        <div>
                          <span className="block font-editorial-sans text-[13px] font-medium">{pg.labelEn}</span>
                          <span className={`block text-[11.5px] ${active ? "text-[#C4AD8A]" : "text-[#625D58]"}`}>
                            {pg.labelTh}
                          </span>
                        </div>
                        <span className={`font-mono text-[11px] ${active ? "text-[#EFE7DC]" : "text-[#625D58]"}`}>
                          {sCount}{gCount ? `+${gCount}G` : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 border border-[#D8D0C5] bg-[#F7F2EA] p-4 text-left text-[12px] leading-relaxed text-[#625D58]">
                <p className="font-medium uppercase tracking-[0.16em] text-[#4A3B34]">Protected Design System</p>
                <p className="mt-1.5">
                  Corporate logos, UI icons, custom architectural maps, Nine Neutrals, typography, transparent navigation, and cursor kit remain strictly protected.
                </p>
              </div>
            </aside>

            {/* Right Main Panel: Visual Slot Overview OR Selected Slot / Gallery Inspector */}
            <div className="lg:col-span-9">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8D0C5] pb-4 text-left">
                <div>
                  <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.22em] text-[#625D58]">
                    {selectedPageObj.route}
                  </p>
                  <h2 className="mt-1 font-display text-[32px] font-light text-[#4A3B34]">
                    {selectedPageObj.labelEn} <span className="text-[20px] text-[#625D58]">· {selectedPageObj.labelTh}</span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={publishNote}
                    onChange={(e) => setPublishNote(e.target.value)}
                    placeholder="Optional publish note…"
                    className="w-56 border border-[#D8D0C5] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[12.5px] text-[#4A3B34] focus:border-[#4A3B34] focus:outline-none"
                  />
                  <Link
                    to={selectedPageObj.route}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#D8D0C5] px-3 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.15em] text-[#4A3B34] hover:border-[#4A3B34]"
                  >
                    <span>Live Page</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Editable Single Media Slots Grid */}
              {pageSlots.length > 0 && (
                <div className="mt-6">
                  <p className="text-left font-editorial-sans text-[11px] uppercase tracking-[0.2em] text-[#625D58]">
                    Editorial Media Slots ({pageSlots.length})
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {pageSlots.map((slot) => {
                      const prev = getSlotPreviewSrc(slot);
                      const isSelected = selectedSlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setSelectedGalleryId(null);
                          }}
                          data-testid={`admin-slot-card-${slot.id}`}
                          className={`group flex flex-col overflow-hidden border text-left transition-all ${
                            isSelected
                              ? "border-[#4A3B34] bg-[#EFE7DC] ring-1 ring-[#4A3B34]"
                              : "border-[#D8D0C5] bg-[#F7F2EA] hover:border-[#81736A]"
                          }`}
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFE7DC]">
                            {prev.empty || !prev.src ? (
                              <div className="flex h-full w-full flex-col items-center justify-center border-b border-dashed border-[#A49386] text-[#625D58]">
                                <ImagePlus className="h-5 w-5" />
                                <span className="mt-1.5 text-[10px] uppercase tracking-[0.16em]">Empty Slot</span>
                              </div>
                            ) : (
                              <img src={prev.src} alt={slot.label} className="h-full w-full object-cover" />
                            )}
                            <span className="absolute left-2.5 top-2.5 bg-[#4A3B34]/88 px-2 py-0.5 font-mono text-[10px] text-[#F7F2EA]">
                              {slot.aspectRatio}
                            </span>
                            <span
                              className={`absolute right-2.5 top-2.5 px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] ${
                                prev.status === "Empty"
                                  ? "bg-[#625D58] text-[#F7F2EA]"
                                  : prev.status.startsWith("Draft")
                                    ? "bg-[#C4AD8A] text-[#4A3B34]"
                                    : "bg-[#F7F2EA]/92 text-[#4A3B34]"
                              }`}
                            >
                              {prev.status}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <p className="font-editorial-sans text-[13px] font-medium text-[#4A3B34]">{slot.label}</p>
                            <p className="mt-0.5 font-mono text-[10.5px] text-[#625D58]">{slot.id}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Editable Galleries */}
              {pageGalleries.length > 0 && (
                <div className="mt-8">
                  <p className="text-left font-editorial-sans text-[11px] uppercase tracking-[0.2em] text-[#625D58]">
                    Editable Galleries ({pageGalleries.length})
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {pageGalleries.map((gal) => {
                      const draftG = adminData?.draft?.galleries?.[gal.id];
                      const count = draftG ? (draftG.empty ? 0 : draftG.items?.length || 0) : gal.defaultItems.length;
                      const isSel = selectedGalleryId === gal.id;
                      return (
                        <button
                          key={gal.id}
                          type="button"
                          onClick={() => {
                            setSelectedGalleryId(gal.id);
                            setSelectedSlotId(null);
                          }}
                          data-testid={`admin-gallery-card-${gal.id}`}
                          className={`flex items-center justify-between border p-5 text-left transition-colors ${
                            isSel
                              ? "border-[#4A3B34] bg-[#EFE7DC] ring-1 ring-[#4A3B34]"
                              : "border-[#D8D0C5] bg-[#F7F2EA] hover:border-[#81736A]"
                          }`}
                        >
                          <div>
                            <p className="font-editorial-sans text-[13.5px] font-medium text-[#4A3B34]">{gal.label}</p>
                            <p className="mt-1 font-mono text-[11px] text-[#625D58]">
                              {gal.id} · {count} item(s)
                            </p>
                          </div>
                          <span className="border border-[#4A3B34] px-3 py-1.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#4A3B34]">
                            Manage Gallery
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── SLOT INSPECTOR PANEL ────────────────────────────────────── */}
              {slotForm && activeSlotDef && (
                <section
                  className="mt-8 border border-[#4A3B34] bg-[#EFE7DC] p-6 text-left"
                  data-testid="admin-slot-inspector"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8D0C5] pb-4">
                    <div>
                      <p className="font-mono text-[11px] text-[#625D58]">
                        {activeSlotDef.id} · Accepts: {activeSlotDef.acceptedKinds.join(", ").toUpperCase()} · Ratio {activeSlotDef.aspectRatio}
                      </p>
                      <h3 className="mt-1 font-display text-[26px] font-light text-[#4A3B34]">
                        {activeSlotDef.label}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 border border-[#4A3B34] bg-[#4A3B34] px-4 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#F7F2EA] hover:bg-[#5D4B43]"
                        data-testid="slot-upload-btn"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload & Replace</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                        className="hidden"
                        onChange={(e) => {
                          handleUploadFiles(e.target.files, { assignToCurrentSlot: true });
                          e.target.value = "";
                        }}
                        data-testid="slot-file-input"
                      />
                      <button
                        type="button"
                        onClick={() => setPickerOpen("main")}
                        className="border border-[#4A3B34] px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#4A3B34] hover:bg-[#F7F2EA]"
                        data-testid="slot-pick-library-btn"
                      >
                        Choose from Library
                      </button>
                      <button
                        type="button"
                        onClick={handleClearSlot}
                        className="border border-[#81736A] px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#625D58] hover:border-[#B42318] hover:text-[#B42318]"
                        data-testid="slot-clear-empty-btn"
                      >
                        Leave Empty
                      </button>
                      <button
                        type="button"
                        onClick={handleResetSlot}
                        className="border border-[#D8D0C5] px-3 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#625D58] hover:text-[#4A3B34]"
                        data-testid="slot-reset-baseline-btn"
                      >
                        Reset Baseline
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Interactive Focal Point & Crop Preview */}
                    <div className="lg:col-span-6">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#625D58]">
                          <Crosshair className="h-3.5 w-3.5" />
                          <span>Click image to set {focalTarget} focal point</span>
                        </span>
                        <div className="inline-flex border border-[#D8D0C5] bg-[#F7F2EA]">
                          {["desktop", "mobile"].map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setFocalTarget(t)}
                              className={`px-3 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.16em] ${
                                focalTarget === t ? "bg-[#4A3B34] text-[#F7F2EA]" : "text-[#625D58]"
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Drag-and-drop & Focal-point target stage */}
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleUploadFiles(e.dataTransfer.files, { assignToCurrentSlot: true });
                        }}
                        onClick={(e) => {
                          if (!activeSlotPreviewUrl) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
                          const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
                          setSlotForm((f) => ({
                            ...f,
                            [focalTarget === "desktop" ? "desktopFocal" : "mobileFocal"]: { x, y },
                          }));
                        }}
                        className="relative aspect-[16/10] w-full cursor-crosshair overflow-hidden border border-[#D8D0C5] bg-[#4A3B34]"
                        data-testid="slot-focal-stage"
                      >
                        {activeSlotPreviewUrl ? (
                          <>
                            <img
                              src={activeSlotPreviewUrl}
                              alt="Slot preview"
                              style={{
                                objectPosition: `${(focalTarget === "desktop" ? slotForm.desktopFocal : slotForm.mobileFocal).x}% ${(focalTarget === "desktop" ? slotForm.desktopFocal : slotForm.mobileFocal).y}%`,
                                transform: slotForm.zoom > 1.01 ? `scale(${slotForm.zoom})` : undefined,
                                transformOrigin: `${(focalTarget === "desktop" ? slotForm.desktopFocal : slotForm.mobileFocal).x}% ${(focalTarget === "desktop" ? slotForm.desktopFocal : slotForm.mobileFocal).y}%`,
                              }}
                              className="h-full w-full object-cover"
                            />
                            <span
                              aria-hidden="true"
                              style={{
                                left: `${(focalTarget === "desktop" ? slotForm.desktopFocal : slotForm.mobileFocal).x}%`,
                                top: `${(focalTarget === "desktop" ? slotForm.desktopFocal : slotForm.mobileFocal).y}%`,
                              }}
                              className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F7F2EA] bg-[#4A3B34]/60 shadow"
                            />
                          </>
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F2EA] text-[#625D58]">
                            <ImagePlus className="h-7 w-7" />
                            <p className="mt-2 font-editorial-sans text-[12px]">
                              Empty Slot · Drop an image/video here or click Upload
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div className="border border-[#D8D0C5] bg-[#F7F2EA] p-3">
                          <label className="block font-editorial-sans text-[10px] uppercase tracking-[0.16em] text-[#625D58]">
                            Crop / Zoom ({slotForm.zoom.toFixed(2)}×)
                          </label>
                          <input
                            type="range"
                            min="1"
                            max="2.2"
                            step="0.05"
                            value={slotForm.zoom}
                            onChange={(e) => setSlotForm((f) => ({ ...f, zoom: parseFloat(e.target.value) }))}
                            className="mt-2 w-full accent-[#4A3B34]"
                          />
                        </div>
                        <div className="border border-[#D8D0C5] bg-[#F7F2EA] p-3 font-mono text-[11px] text-[#625D58]">
                          <p>Desktop: {slotForm.desktopFocal.x}% · {slotForm.desktopFocal.y}%</p>
                          <p className="mt-1">Mobile: {slotForm.mobileFocal.x}% · {slotForm.mobileFocal.y}%</p>
                        </div>
                      </div>
                    </div>

                    {/* Bilingual Metadata, Poster & Language Override Controls */}
                    <div className="space-y-4 lg:col-span-6">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                            Alt Text (English)
                          </label>
                          <input
                            type="text"
                            value={slotForm.altEn}
                            onChange={(e) => setSlotForm((f) => ({ ...f, altEn: e.target.value }))}
                            className="mt-1.5 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[13px] text-[#4A3B34]"
                            data-testid="slot-alt-en"
                          />
                        </div>
                        <div>
                          <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                            Alt Text (ภาษาไทย)
                          </label>
                          <input
                            type="text"
                            value={slotForm.altTh}
                            onChange={(e) => setSlotForm((f) => ({ ...f, altTh: e.target.value }))}
                            className="mt-1.5 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[13px] text-[#4A3B34]"
                            data-testid="slot-alt-th"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                            Caption (English)
                          </label>
                          <input
                            type="text"
                            value={slotForm.captionEn}
                            onChange={(e) => setSlotForm((f) => ({ ...f, captionEn: e.target.value }))}
                            className="mt-1.5 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[13px] text-[#4A3B34]"
                          />
                        </div>
                        <div>
                          <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                            Caption (ภาษาไทย)
                          </label>
                          <input
                            type="text"
                            value={slotForm.captionTh}
                            onChange={(e) => setSlotForm((f) => ({ ...f, captionTh: e.target.value }))}
                            className="mt-1.5 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[13px] text-[#4A3B34]"
                          />
                        </div>
                      </div>

                      {activeSlotDef.acceptedKinds.includes("video") && (
                        <div className="flex items-center justify-between border border-[#D8D0C5] bg-[#F7F2EA] px-4 py-3">
                          <div>
                            <p className="font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#4A3B34]">
                              Video Poster Image
                            </p>
                            <p className="text-[12px] text-[#625D58]">
                              {slotForm.posterAssetId ? assetsById[slotForm.posterAssetId]?.filename || slotForm.posterAssetId : "Auto-extracted / baseline poster"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPickerOpen("poster")}
                            className="border border-[#4A3B34] px-3 py-1.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34]"
                          >
                            Select Poster
                          </button>
                        </div>
                      )}

                      <div className="border border-[#D8D0C5] bg-[#F7F2EA] px-4 py-3">
                        <label className="flex items-center gap-2.5 font-editorial-sans text-[12.5px] text-[#4A3B34]">
                          <input
                            type="checkbox"
                            checked={slotForm.useLangOverride}
                            onChange={(e) => setSlotForm((f) => ({ ...f, useLangOverride: e.target.checked }))}
                            className="accent-[#4A3B34]"
                          />
                          <span>Use separate Thai-language media asset override (default: EN & TH synchronized)</span>
                        </label>
                        {slotForm.useLangOverride && (
                          <div className="mt-3 flex items-center justify-between">
                            <span className="font-mono text-[11px] text-[#625D58]">
                              {slotForm.thOverrideAssetId ? assetsById[slotForm.thOverrideAssetId]?.filename || slotForm.thOverrideAssetId : "No Thai override selected"}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPickerOpen("thOverride")}
                              className="border border-[#4A3B34] px-3 py-1 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34]"
                            >
                              Pick TH Asset
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSlotId(null)}
                          className="px-4 py-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#625D58]"
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={handleSaveSlot}
                          className="border border-[#4A3B34] bg-[#4A3B34] px-6 py-2.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-50"
                          data-testid="slot-save-draft-btn"
                        >
                          Save Slot to Draft
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* ── GALLERY EDITOR PANEL ────────────────────────────────────── */}
              {selectedGalleryId && GALLERIES_BY_ID[selectedGalleryId] && (
                <section
                  className="mt-8 border border-[#4A3B34] bg-[#EFE7DC] p-6 text-left"
                  data-testid="admin-gallery-editor"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8D0C5] pb-4">
                    <div>
                      <p className="font-mono text-[11px] text-[#625D58]">{selectedGalleryId}</p>
                      <h3 className="mt-1 font-display text-[26px] font-light text-[#4A3B34]">
                        {GALLERIES_BY_ID[selectedGalleryId].label}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => bulkInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 border border-[#4A3B34] bg-[#4A3B34] px-4 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#F7F2EA]"
                        data-testid="gallery-bulk-upload-btn"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Bulk Upload</span>
                      </button>
                      <input
                        ref={bulkInputRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          handleUploadFiles(e.target.files, { appendToCurrentGallery: true });
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setPickerOpen("galleryAdd")}
                        className="border border-[#4A3B34] px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#4A3B34]"
                      >
                        Add from Library
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveGallery([], true)}
                        className="border border-[#81736A] px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#625D58]"
                        data-testid="gallery-clear-empty-btn"
                      >
                        Leave Empty
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          postStateAction(
                            { action: "update_gallery", galleryId: selectedGalleryId, resetToDefault: true },
                            "Restored gallery to approved baseline.",
                          )
                        }
                        className="border border-[#D8D0C5] px-3 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#625D58]"
                      >
                        Reset Baseline
                      </button>
                    </div>
                  </div>

                  {galleryItems.length === 0 ? (
                    <div className="mt-6 border border-dashed border-[#A49386] bg-[#F7F2EA] p-10 text-center text-[#625D58]">
                      Gallery is currently empty (hidden cleanly on public website). Use Bulk Upload or Add from Library to populate.
                    </div>
                  ) : (
                    <ul className="mt-6 space-y-3" data-testid="gallery-items-list">
                      {galleryItems.map((item, idx) => {
                        const a = item.assetId ? assetsById[item.assetId] : null;
                        const src = a ? a.thumbUrl || a.displayUrl : item.legacySrc;
                        return (
                          <li
                            key={item.id || `${src}-${idx}`}
                            draggable
                            onDragStart={() => setDragIdx(idx)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => {
                              if (dragIdx !== null) moveGalleryItem(dragIdx, idx);
                              setDragIdx(null);
                            }}
                            className="flex flex-wrap items-center gap-4 border border-[#D8D0C5] bg-[#F7F2EA] p-3"
                            data-testid={`gallery-item-row-${idx}`}
                          >
                            <span className="w-6 text-center font-mono text-[11px] text-[#625D58]">{idx + 1}</span>
                            <img src={src} alt="" className="h-14 w-20 shrink-0 bg-[#EFE7DC] object-cover" />
                            <div className="min-w-[200px] flex-1 space-y-1.5">
                              <input
                                type="text"
                                placeholder="Caption (EN)"
                                value={item.caption?.en || ""}
                                onChange={(e) => {
                                  const next = [...galleryItems];
                                  next[idx] = { ...item, caption: { ...(item.caption || {}), en: e.target.value } };
                                  setGalleryItems(next);
                                }}
                                className="w-full border border-[#D8D0C5] bg-white/60 px-2.5 py-1 text-[12.5px] text-[#4A3B34]"
                              />
                              <input
                                type="text"
                                placeholder="คำบรรยาย (TH)"
                                value={item.caption?.th || ""}
                                onChange={(e) => {
                                  const next = [...galleryItems];
                                  next[idx] = { ...item, caption: { ...(item.caption || {}), th: e.target.value } };
                                  setGalleryItems(next);
                                }}
                                className="w-full border border-[#D8D0C5] bg-white/60 px-2.5 py-1 text-[12.5px] text-[#4A3B34]"
                              />
                            </div>
                            {GALLERIES_BY_ID[selectedGalleryId].supportsCategories && (
                              <select
                                value={item.category || "landscape"}
                                onChange={(e) => {
                                  const next = [...galleryItems];
                                  next[idx] = { ...item, category: e.target.value };
                                  setGalleryItems(next);
                                }}
                                className="border border-[#D8D0C5] bg-[#EFE7DC] px-2.5 py-1.5 text-[11.5px] uppercase tracking-[0.1em] text-[#4A3B34]"
                              >
                                <option value="landscape">Landscape</option>
                                <option value="architecture">Architecture</option>
                                <option value="lifestyle">Lifestyle</option>
                              </select>
                            )}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveGalleryItem(idx, idx - 1)}
                                disabled={idx === 0}
                                aria-label="Move up"
                                data-testid={`gallery-move-up-${idx}`}
                                className="border border-[#D8D0C5] p-1.5 text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveGalleryItem(idx, idx + 1)}
                                disabled={idx === galleryItems.length - 1}
                                aria-label="Move down"
                                data-testid={`gallery-move-down-${idx}`}
                                className="border border-[#D8D0C5] p-1.5 text-[#4A3B34] hover:bg-[#EFE7DC] disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setGalleryItems(galleryItems.filter((_, i) => i !== idx))}
                                aria-label="Remove item"
                                className="border border-[#D8D0C5] p-1.5 text-[#625D58] hover:border-[#B42318] hover:text-[#B42318]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedGalleryId(null)}
                      className="px-4 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#625D58]"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => handleSaveGallery(galleryItems, galleryItems.length === 0)}
                      className="border border-[#4A3B34] bg-[#4A3B34] px-6 py-2.5 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7F2EA]"
                      data-testid="gallery-save-draft-btn"
                    >
                      Save Gallery Order to Draft
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>
        ) : activeTab === "library" ? (
          /* ── TAB 2: SEARCHABLE MEDIA LIBRARY & BULK UPLOAD ────────────────── */
          <div className="space-y-6 text-left">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleUploadFiles(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center border border-dashed border-[#A49386] bg-[#EFE7DC] px-6 py-10 text-center"
              data-testid="library-dropzone"
            >
              <Upload className="h-7 w-7 text-[#4A3B34]" strokeWidth={1.35} />
              <p className="mt-3 font-display text-[24px] font-light text-[#4A3B34]">
                Drag & drop photography or video here
              </p>
              <p className="mt-1 font-editorial-sans text-[12.5px] text-[#625D58]">
                Supported: JPG, PNG, WebP, AVIF (up to 35 MB) · MP4, WebM (up to 250 MB). High-resolution originals are archived privately.
              </p>
              <label className="mt-5 inline-flex cursor-pointer items-center gap-2 border border-[#4A3B34] bg-[#4A3B34] px-6 py-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#F7F2EA] hover:bg-[#5D4B43]">
                <span>Select Files to Upload</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadFiles(e.target.files);
                    e.target.value = "";
                  }}
                  data-testid="library-file-input"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625D58]" />
                <input
                  type="text"
                  value={libQuery}
                  onChange={(e) => setLibQuery(e.target.value)}
                  placeholder="Search filename, alt text, or ID…"
                  className="w-full border border-[#D8D0C5] bg-[#F7F2EA] py-2 pl-9 pr-3 font-editorial-sans text-[13px] text-[#4A3B34]"
                  data-testid="library-search-input"
                />
              </div>
              <div className="flex gap-2">
                {["all", "image", "video", "unused"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setLibKind(k)}
                    className={`border px-3.5 py-1.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] ${
                      libKind === k ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]" : "border-[#D8D0C5] text-[#625D58]"
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            {filteredLibrary.length === 0 ? (
              <p className="border border-[#D8D0C5] bg-[#EFE7DC] p-10 text-center font-editorial-sans text-[13.5px] text-[#625D58]">
                No uploaded media assets match this filter yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredLibrary.map((asset) => {
                  const usedCount = (asset.usage?.publishedSlots?.length || 0) + (asset.usage?.draftSlots?.length || 0);
                  return (
                    <article
                      key={asset.id}
                      className="flex flex-col border border-[#D8D0C5] bg-[#EFE7DC]"
                      data-testid={`library-asset-${asset.id}`}
                    >
                      <div className="relative aspect-[16/10] bg-[#4A3B34]">
                        {asset.kind === "video" ? (
                          asset.posterUrl ? (
                            <img src={asset.posterUrl} alt={asset.filename} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#F7F2EA]">
                              <Film className="h-8 w-8" />
                            </div>
                          )
                        ) : (
                          <img src={asset.thumbUrl || asset.displayUrl} alt={asset.filename} className="h-full w-full object-cover" />
                        )}
                        <span className="absolute left-2 top-2 bg-[#4A3B34]/90 px-2 py-0.5 font-mono text-[10px] uppercase text-[#F7F2EA]">
                          {asset.kind} · {formatBytes(asset.size)}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="truncate font-editorial-sans text-[13px] font-medium text-[#4A3B34]" title={asset.filename}>
                          {asset.filename}
                        </p>
                        <p className="mt-0.5 font-mono text-[10.5px] text-[#625D58]">
                          {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ""}
                          {formatDate(asset.createdAt)}
                        </p>
                        <div className="mt-3 text-[11.5px] text-[#625D58]">
                          {usedCount > 0 ? (
                            <p className="text-[#4A3B34]">
                              Used in: {[...(asset.usage?.publishedSlots || []), ...(asset.usage?.draftSlots || [])].slice(0, 3).join(", ")}
                            </p>
                          ) : (
                            <p>Unused (private library only)</p>
                          )}
                        </div>
                        <div className="mt-auto flex items-center justify-between border-t border-[#D8D0C5] pt-3">
                          <a
                            href={asset.originalArchiveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34] underline underline-offset-4"
                          >
                            Original Archive
                          </a>
                          <button
                            type="button"
                            disabled={usedCount > 0 || busyAction || adminData?.productionHold !== false}
                            onClick={() => postStateAction({ action: "delete_asset", assetId: asset.id }, `Deleted ${asset.filename}.`)}
                            title={
                              adminData?.productionHold !== false
                                ? "Production HOLD: asset deletion is locked."
                                : usedCount > 0
                                  ? "Remove from active slots before deleting"
                                  : "Delete permanently"
                            }
                            className="inline-flex items-center gap-1 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#625D58] hover:text-[#B42318] disabled:opacity-35"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : activeTab === "revisions" ? (
          /* ── TAB 3: PREVIOUS-VERSION RECOVERY ─────────────────────────────── */
          <div className="space-y-4 text-left" data-testid="admin-revisions-panel">
            <h2 className="font-display text-[28px] font-light text-[#4A3B34]">Published Revision History</h2>
            {(!adminData?.revisions || adminData.revisions.length === 0) ? (
              <p className="border border-[#D8D0C5] bg-[#EFE7DC] p-8 font-editorial-sans text-[13.5px] text-[#625D58]">
                No previous revisions yet. Every Publish automatically archives the prior live state for instant recovery.
              </p>
            ) : (
              <div className="divide-y divide-[#D8D0C5] border border-[#D8D0C5] bg-[#EFE7DC]">
                {adminData.revisions.map((rev) => (
                  <div key={rev.revisionId} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div>
                      <p className="font-mono text-[12px] font-medium text-[#4A3B34]">{rev.revisionId}</p>
                      <p className="mt-0.5 font-editorial-sans text-[13.5px] text-[#4A3B34]">{rev.note}</p>
                      <p className="mt-0.5 text-[11.5px] text-[#625D58]">
                        {formatDate(rev.createdAt)} · {rev.createdBy} · {rev.slotCount} slot override(s), {rev.galleryCount} gallery override(s)
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() =>
                          postStateAction(
                            { action: "rollback", revisionId: rev.revisionId, publishImmediately: false },
                            `Loaded revision ${rev.revisionId} into Draft for preview.`,
                          )
                        }
                        className="border border-[#4A3B34] px-3.5 py-2 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34] hover:bg-[#F7F2EA]"
                      >
                        Load to Draft
                      </button>
                      <button
                        type="button"
                        disabled={busyAction || adminData?.productionHold !== false}
                        title={adminData?.productionHold !== false ? "Production HOLD: live rollback is locked." : undefined}
                        onClick={() =>
                          postStateAction(
                            { action: "rollback", revisionId: rev.revisionId, publishImmediately: true },
                            `Rolled back live website to ${rev.revisionId}.`,
                          )
                        }
                        className="border border-[#4A3B34] bg-[#4A3B34] px-3.5 py-2 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#F7F2EA] hover:bg-[#5D4B43] disabled:opacity-45"
                        data-testid={`rollback-publish-${rev.revisionId}`}
                      >
                        {adminData?.productionHold !== false ? "Restore Locked (HOLD)" : "Restore & Publish"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ── TAB 4: SECURITY AUDIT TRAIL ──────────────────────────────────── */
          <div className="space-y-4 text-left" data-testid="admin-audit-panel">
            <h2 className="font-display text-[28px] font-light text-[#4A3B34]">Media Governance Audit Trail</h2>
            <div className="overflow-x-auto border border-[#D8D0C5] bg-[#EFE7DC]">
              <table className="w-full text-left font-editorial-sans text-[12.5px]">
                <thead className="border-b border-[#D8D0C5] bg-[#4A3B34] text-[10.5px] uppercase tracking-[0.16em] text-[#F7F2EA]">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C5]">
                  {(adminData?.audit || []).map((ev) => (
                    <tr key={ev.id}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-[#625D58]">{formatDate(ev.timestamp)}</td>
                      <td className="px-4 py-2.5 text-[#4A3B34]">{ev.actor}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[#5D4B43]">{ev.action}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[#4A3B34]">{ev.target}</td>
                      <td className="px-4 py-2.5 text-[#625D58]">{ev.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* ── MODAL LIBRARY PICKER ───────────────────────────────────────────── */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3B34]/75 p-6 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col border border-[#D8D0C5] bg-[#F7F2EA] text-left">
            <div className="flex items-center justify-between border-b border-[#D8D0C5] px-6 py-4">
              <h3 className="font-display text-[24px] font-light text-[#4A3B34]">Select from Media Library</h3>
              <button type="button" onClick={() => setPickerOpen(false)} aria-label="Close picker">
                <X className="h-5 w-5 text-[#4A3B34]" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 overflow-y-auto p-6 sm:grid-cols-3 md:grid-cols-4">
              {(adminData?.library || [])
                .filter((a) => {
                  if (pickerOpen === "poster" || pickerOpen === "galleryAdd") return a.kind === "image";
                  if (activeSlotDef && !activeSlotDef.acceptedKinds.includes(a.kind)) return false;
                  return true;
                })
                .map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      if (pickerOpen === "main") {
                        setSlotForm((f) => ({ ...f, empty: false, assetId: asset.id }));
                      } else if (pickerOpen === "poster") {
                        setSlotForm((f) => ({ ...f, posterAssetId: asset.id }));
                      } else if (pickerOpen === "thOverride") {
                        setSlotForm((f) => ({ ...f, thOverrideAssetId: asset.id }));
                      } else if (pickerOpen === "galleryAdd") {
                        setGalleryItems((prev) => [
                          ...prev,
                          {
                            id: `gi-${Date.now().toString(36)}`,
                            assetId: asset.id,
                            category: "landscape",
                            desktopFocal: { x: 50, y: 50 },
                            alt: asset.defaultAlt || { en: asset.filename, th: asset.filename },
                            caption: asset.defaultCaption || { en: "", th: "" },
                          },
                        ]);
                        setGalleryEmpty(false);
                      }
                      setPickerOpen(false);
                    }}
                    className="group overflow-hidden border border-[#D8D0C5] bg-[#EFE7DC] text-left hover:border-[#4A3B34]"
                  >
                    <div className="aspect-[16/10] bg-[#4A3B34]">
                      {asset.kind === "video" ? (
                        asset.posterUrl ? (
                          <img src={asset.posterUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#F7F2EA]"><Film className="h-6 w-6" /></div>
                        )
                      ) : (
                        <img src={asset.thumbUrl || asset.displayUrl} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <p className="truncate px-2.5 py-2 text-[11.5px] text-[#4A3B34]">{asset.filename}</p>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
