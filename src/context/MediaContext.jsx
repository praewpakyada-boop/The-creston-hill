import { containsExcludedArchitecture } from "@/data/architecturalAssetPolicy";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { GALLERIES_BY_ID, SLOTS_BY_ID } from "@/data/mediaSlots";
import {
  fetchCloudEditorState,
  getCachedCloudState,
  isDraftPreviewMode,
  readGalleryOverrides,
  readMediaOverrides,
  resolveAllMediaBlobUrls,
  subscribeOverridesChanged,
} from "@/lib/siteOverrides";

const MediaContext = createContext(null);

function focalToObjectPosition(focal, fallback = "50% 50%") {
  if (!focal || !Number.isFinite(Number(focal.x)) || !Number.isFinite(Number(focal.y))) {
    return fallback;
  }
  return `${Math.round(Number(focal.x))}% ${Math.round(Number(focal.y))}%`;
}

export function MediaProvider({ children }) {
  const [payload, setPayload] = useState({
    mode: "published",
    revisionId: "baseline",
    slots: {},
    galleries: {},
    assets: {},
  });
  const [loaded, setLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [visualEditMode, setVisualEditMode] = useState(false);
  const [previewDraft, setPreviewDraft] = useState(false);
  const [activeEditSlotId, setActiveEditSlotId] = useState(null);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  );
  const [localMediaOverrides, setLocalMediaOverrides] = useState(() => readMediaOverrides());
  const [localGalleryOverrides, setLocalGalleryOverrides] = useState(() => readGalleryOverrides());
  const [cloudMediaOverrides, setCloudMediaOverrides] = useState(
    () => getCachedCloudState()?.published?.media || {},
  );
  const [cloudGalleryOverrides, setCloudGalleryOverrides] = useState(
    () => getCachedCloudState()?.published?.galleries || {},
  );
  const [localBlobUrls, setLocalBlobUrls] = useState({});

  useEffect(() => {
    let active = true;
    const syncLocalMedia = () => {
      const overrides = readMediaOverrides();
      setLocalMediaOverrides(overrides);
      setLocalGalleryOverrides(readGalleryOverrides());
      resolveAllMediaBlobUrls(overrides).then((urls) => {
        if (active) setLocalBlobUrls(urls);
      });
    };
    const syncCloudMedia = (force = false) => {
      fetchCloudEditorState(force).then((state) => {
        if (!active || !state?.published) return;
        setCloudMediaOverrides(state.published.media || {});
        setCloudGalleryOverrides(state.published.galleries || {});
      });
    };

    syncLocalMedia();
    syncCloudMedia(false);

    const unsub = subscribeOverridesChanged((scope) => {
      if (scope === "all" || scope === "media" || scope === "gallery") {
        syncLocalMedia();
      }
      if (scope === "all" || scope === "cloud") {
        const cached = getCachedCloudState();
        if (cached?.published) {
          setCloudMediaOverrides(cached.published.media || {});
          setCloudGalleryOverrides(cached.published.galleries || {});
        } else {
          syncCloudMedia(true);
        }
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const fetchMediaState = useCallback(async (wantDraft = false) => {
    try {
      const url = wantDraft ? "/api/media/state?mode=draft" : "/api/media/state?mode=published";
      const res = await fetch(url, { credentials: "include", cache: "no-store" });
      if (res.status === 401 && wantDraft) {
        // Anonymous visitor requesting draft -> fail safely back to published
        setPreviewDraft(false);
        setVisualEditMode(false);
        const pubRes = await fetch("/api/media/state?mode=published", { cache: "no-store" });
        if (pubRes.ok) {
          setPayload(await pubRes.json());
        }
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setPayload(data);
      }
    } catch {
      // Graceful fallback to approved baseline static assets if API unavailable
    } finally {
      setLoaded(true);
    }
  }, []);

  // Check URL params / sessionStorage ONLY for authenticated preview or visual edit mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wantsEdit = params.get("editMedia") === "1" || sessionStorage.getItem("ch_visual_edit") === "1";
    const wantsDraft = wantsEdit || params.get("previewMedia") === "draft" || sessionStorage.getItem("ch_preview_draft") === "1";

    if (!wantsDraft) {
      fetchMediaState(false);
      return;
    }

    // Verify server-side session cookie before enabling draft preview or visual edit controls
    fetch("/api/media/auth", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((auth) => {
        if (auth.authenticated) {
          setIsAdmin(true);
          setAdminUser(auth.user || null);
          setPreviewDraft(true);
          setVisualEditMode(wantsEdit);
          if (wantsEdit) sessionStorage.setItem("ch_visual_edit", "1");
          if (wantsDraft) sessionStorage.setItem("ch_preview_draft", "1");
          return fetchMediaState(true);
        }
        sessionStorage.removeItem("ch_visual_edit");
        sessionStorage.removeItem("ch_preview_draft");
        setIsAdmin(false);
        setPreviewDraft(false);
        setVisualEditMode(false);
        return fetchMediaState(false);
      })
      .catch(() => {
        fetchMediaState(false);
      });
  }, [fetchMediaState]);

  const exitVisualMode = useCallback(() => {
    sessionStorage.removeItem("ch_visual_edit");
    sessionStorage.removeItem("ch_preview_draft");
    setVisualEditMode(false);
    setPreviewDraft(false);
    setActiveEditSlotId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("editMedia");
    url.searchParams.delete("previewMedia");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    fetchMediaState(false);
  }, [fetchMediaState]);

  const resolveSlot = useCallback(
    (slotId, lang = "en", fallbackOverrides = {}) => {
      const def = SLOTS_BY_ID[slotId] || {};

      // Site Editor live overrides (local draft layered over cloud published)
      const draftAllowed = isDraftPreviewMode();
      const localOv = (draftAllowed ? localMediaOverrides?.[slotId] : null) || cloudMediaOverrides?.[slotId];
      if (localOv && !containsExcludedArchitecture(localOv)) {
        const resolvedLocalSrc = localOv.blobKey ? localBlobUrls?.[slotId] : localOv.src;
        if (resolvedLocalSrc) {
          const localAlt =
            (lang === "th" ? localOv.alt?.th : localOv.alt?.en) ||
            fallbackOverrides.alt ||
            (lang === "th" ? def.defaultAlt?.th : def.defaultAlt?.en) ||
            "";
          const fallbackPos = fallbackOverrides.objectPosition || focalToObjectPosition(def.defaultFocal);
          return {
            slotId,
            empty: false,
            essential: Boolean(def.essential),
            kind: localOv.kind || def.defaultKind || "image",
            mime: localOv.mime || (localOv.kind === "video" ? "video/mp4" : undefined),
            src: resolvedLocalSrc,
            desktopSrc: resolvedLocalSrc,
            mobileSrc: resolvedLocalSrc,
            poster: localOv.poster || fallbackOverrides.poster || def.defaultPoster || null,
            alt: localAlt,
            caption: "",
            objectPosition: focalToObjectPosition(localOv.focal, fallbackPos),
            crop: localOv.zoom && Number(localOv.zoom) !== 1 ? { zoom: Number(localOv.zoom) } : null,
            grade: localOv.grade || null,
            playbackRate: typeof localOv.playbackRate === "number" ? localOv.playbackRate : null,
            assetId: null,
            isCustom: true,
          };
        }
      }

      const assignment = payload.slots?.[slotId];
      if (containsExcludedArchitecture(assignment)) return { slotId, empty: true, src: null };

      // Explicit Owner Empty State (§02)
      if (assignment?.empty === true) {
        return {
          slotId,
          empty: true,
          essential: Boolean(def.essential),
          kind: def.defaultKind || "image",
          src: null,
          poster: null,
          alt: "",
          caption: "",
          objectPosition: "50% 50%",
          crop: null,
          isCustom: true,
        };
      }

      const langOv = assignment?.langOverrides?.[lang];
      const effectiveAssetId = langOv?.assetId ?? assignment?.assetId ?? null;
      const effectivePosterId = langOv?.posterAssetId ?? assignment?.posterAssetId ?? null;
      const asset = effectiveAssetId ? payload.assets?.[effectiveAssetId] : null;
      const posterAsset = effectivePosterId ? payload.assets?.[effectivePosterId] : null;

      const desktopFocal = langOv?.desktopFocal || assignment?.desktopFocal || def.defaultFocal || { x: 50, y: 50 };
      const mobileFocal = langOv?.mobileFocal || assignment?.mobileFocal || desktopFocal;
      const activeFocal = isMobileViewport ? mobileFocal : desktopFocal;

      const fallbackSrc = fallbackOverrides.src ?? def.defaultSrc ?? null;
      const fallbackPoster = fallbackOverrides.poster ?? def.defaultPoster ?? null;
      const fallbackPos = fallbackOverrides.objectPosition || focalToObjectPosition(def.defaultFocal);

      if (asset && !containsExcludedArchitecture(asset) && !containsExcludedArchitecture(posterAsset)) {
        const chosenSrc =
          asset.kind === "video"
            ? asset.displayUrl
            : isMobileViewport
              ? asset.mobileUrl || asset.displayUrl
              : asset.desktopUrl || asset.displayUrl;
        const resolvedAlt =
          (lang === "th" ? assignment?.alt?.th : assignment?.alt?.en) ||
          (lang === "th" ? asset.defaultAlt?.th : asset.defaultAlt?.en) ||
          fallbackOverrides.alt ||
          (lang === "th" ? def.defaultAlt?.th : def.defaultAlt?.en) ||
          "";
        const resolvedCaption =
          (lang === "th" ? assignment?.caption?.th : assignment?.caption?.en) ||
          (lang === "th" ? asset.defaultCaption?.th : asset.defaultCaption?.en) ||
          fallbackOverrides.caption ||
          "";

        return {
          slotId,
          empty: false,
          essential: Boolean(def.essential),
          kind: asset.kind,
          mime: asset.mime,
          src: chosenSrc,
          desktopSrc: asset.desktopUrl || asset.displayUrl,
          mobileSrc: asset.mobileUrl || asset.displayUrl,
          poster: posterAsset?.displayUrl || asset.posterUrl || fallbackPoster,
          alt: resolvedAlt,
          caption: resolvedCaption,
          objectPosition: focalToObjectPosition(activeFocal, fallbackPos),
          crop: assignment?.crop || null,
          assetId: asset.id,
          isCustom: true,
        };
      }

      // Approved baseline static media preserved until owner replaces or removes it
      return {
        slotId,
        empty: false,
        essential: Boolean(def.essential),
        kind: fallbackOverrides.kind || def.defaultKind || "image",
        src: fallbackSrc,
        poster: posterAsset?.displayUrl || fallbackPoster,
        alt:
          (lang === "th" ? assignment?.alt?.th : assignment?.alt?.en) ||
          fallbackOverrides.alt ||
          (lang === "th" ? def.defaultAlt?.th : def.defaultAlt?.en) ||
          "",
        caption:
          (lang === "th" ? assignment?.caption?.th : assignment?.caption?.en) ||
          fallbackOverrides.caption ||
          "",
        objectPosition: assignment?.desktopFocal || assignment?.mobileFocal
          ? focalToObjectPosition(activeFocal, fallbackPos)
          : fallbackPos,
        crop: assignment?.crop || null,
        assetId: null,
        isCustom: Boolean(assignment),
      };
    },
    [payload, isMobileViewport, localMediaOverrides, cloudMediaOverrides, localBlobUrls],
  );

  const resolveGallery = useCallback(
    (galleryId, lang = "en") => {
      const def = GALLERIES_BY_ID[galleryId];
      const draftAllowed = isDraftPreviewMode();
      const editorGal =
        (draftAllowed ? localGalleryOverrides?.[galleryId] : null) ||
        cloudGalleryOverrides?.[galleryId];

      if (editorGal && Array.isArray(editorGal.items)) {
        const resolvedEditor = editorGal.items
          .map((item) => {
            const src = item.src || item.legacySrc || null;
            if (!src) return null;
            return {
              ...item,
              kind: item.kind || "image",
              src,
              poster: item.poster || null,
              objectPosition: item.focal ? focalToObjectPosition(item.focal) : "50% 50%",
              resolvedAlt: (lang === "th" ? item.alt?.th : item.alt?.en) || "",
              resolvedCaption: (lang === "th" ? item.caption?.th : item.caption?.en) || "",
            };
          })
          .filter(Boolean);
        return { galleryId, empty: resolvedEditor.length === 0, items: resolvedEditor };
      }

      const assignment = payload.galleries?.[galleryId];

      if (assignment?.empty === true) {
        return { galleryId, empty: true, items: [] };
      }

      const sourceItems = assignment ? assignment.items || [] : def?.defaultItems || [];
      const resolved = sourceItems
        .map((item) => {
          const asset = item.assetId ? payload.assets?.[item.assetId] : null;
          const src = asset
            ? asset.kind === "video"
              ? asset.displayUrl
              : isMobileViewport
                ? asset.mobileUrl || asset.displayUrl
                : asset.desktopUrl || asset.displayUrl
            : item.legacySrc || null;
          if (!src) return null;
          const focal = isMobileViewport ? item.mobileFocal || item.desktopFocal : item.desktopFocal;
          return {
            ...item,
            kind: asset?.kind || "image",
            src,
            poster: asset?.posterUrl || null,
            objectPosition: focal ? focalToObjectPosition(focal) : "50% 50%",
            resolvedAlt:
              (lang === "th" ? item.alt?.th : item.alt?.en) ||
              (lang === "th" ? asset?.defaultAlt?.th : asset?.defaultAlt?.en) ||
              "",
            resolvedCaption:
              (lang === "th" ? item.caption?.th : item.caption?.en) ||
              (lang === "th" ? asset?.defaultCaption?.th : asset?.defaultCaption?.en) ||
              "",
          };
        })
        .filter(Boolean);

      return { galleryId, empty: resolved.length === 0, items: resolved };
    },
    [payload, isMobileViewport, localGalleryOverrides, cloudGalleryOverrides],
  );

  const value = useMemo(
    () => ({
      loaded,
      mode: payload.mode,
      revisionId: payload.revisionId,
      isAdmin,
      adminUser,
      visualEditMode: isAdmin && visualEditMode,
      previewDraft: isAdmin && previewDraft,
      activeEditSlotId,
      setActiveEditSlotId,
      resolveSlot,
      resolveGallery,
      refreshMedia: () => fetchMediaState(isAdmin && previewDraft),
      exitVisualMode,
    }),
    [
      loaded,
      payload.mode,
      payload.revisionId,
      isAdmin,
      adminUser,
      visualEditMode,
      previewDraft,
      activeEditSlotId,
      resolveSlot,
      resolveGallery,
      fetchMediaState,
      exitVisualMode,
    ],
  );

  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

export function useMedia() {
  const ctx = useContext(MediaContext);
  if (!ctx) {
    throw new Error("useMedia must be used within MediaProvider");
  }
  return ctx;
}
