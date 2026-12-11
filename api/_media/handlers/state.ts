import crypto from "node:crypto";
import { requireAdminSession } from "../lib/auth.js";
import {
  appendAudit,
  buildPublicAssetUrls,
  buildUsageMap,
  deleteBinaryObjects,
  getStorageMode,
  readStoreState,
  serializePublicPayload,
  writeStoreState,
  type GalleryItemEntry,
  type SlotAssignment,
} from "../lib/store.js";

// Owner release approval is a separate code change; keep live publish locked until approved.
const PRODUCTION_HOLD = true;

export default async function handler(req: any, res: any) {
  const storage = getStorageMode();

  if (req.method === "GET") {
    const mode = String(req.query?.mode || "published");
    const state = await readStoreState();

    if (mode === "published") {
      // Published state JSON is tiny (~2-10 KB) and must reflect Publish / Rollback immediately.
      // Heavy binary assets (/api/media/asset?id=...&v=desktop) use immutable long-lived CDN caching.
      res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
      return res.status(200).json(serializePublicPayload(state, "published"));
    }

    // Any non-published mode (draft or admin) strictly requires server-verified Owner session
    res.setHeader("Cache-Control", "no-store");
    const user = requireAdminSession(req);
    if (!user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    if (mode === "draft") {
      return res.status(200).json(serializePublicPayload(state, "draft"));
    }

    if (mode === "admin") {
      const usage = buildUsageMap(state);
      return res.status(200).json({
        user,
        productionHold: PRODUCTION_HOLD,
        storageMode: storage.mode,
        storageAccess: storage.access,
        published: state.published,
        draft: state.draft,
        library: state.library.map((a) => ({
          ...buildPublicAssetUrls(a, true),
          uploadedBy: a.uploadedBy,
          usage: usage[a.id] || { publishedSlots: [], draftSlots: [] },
        })),
        revisions: state.revisions.map((r) => ({
          revisionId: r.revisionId,
          createdAt: r.createdAt,
          createdBy: r.createdBy,
          note: r.note,
          slotCount: Object.keys(r.snapshot.slots || {}).length,
          galleryCount: Object.keys(r.snapshot.galleries || {}).length,
        })),
        audit: state.audit.slice(0, 60),
      });
    }

    return res.status(400).json({ error: "Invalid mode parameter." });
  }

  if (req.method === "POST" || req.method === "PATCH") {
    res.setHeader("Cache-Control", "no-store");
    const user = requireAdminSession(req);
    if (!user) {
      return res.status(401).json({ error: "Owner authentication required." });
    }
    if (storage.mode === "unconfigured") {
      return res.status(503).json({ error: "Private Vercel Blob storage is required. Configure BLOB_READ_WRITE_TOKEN for a private store and BLOB_STORE_ACCESS=private." });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const action = String(body.action || "");
    if (
      PRODUCTION_HOLD &&
      (action === "publish" ||
        action === "delete_asset" ||
        (action === "rollback" && Boolean(body.publishImmediately)))
    ) {
      return res.status(423).json({ error: "Production HOLD: live changes are locked." });
    }
    const state = await readStoreState();
    const now = new Date().toISOString();

    if (action === "update_slot") {
      const slotId = String(body.slotId || "").trim();
      if (!slotId || !/^[a-z0-9._-]{2,90}$/i.test(slotId)) {
        return res.status(400).json({ error: "Invalid slotId." });
      }
      const next: SlotAssignment = {
        slotId,
        empty: Boolean(body.empty),
        assetId: body.empty ? null : body.assetId ?? null,
        posterAssetId: body.empty ? null : body.posterAssetId ?? null,
        desktopFocal: body.desktopFocal || undefined,
        mobileFocal: body.mobileFocal || undefined,
        crop: body.crop || null,
        alt: body.alt || undefined,
        caption: body.caption || undefined,
        langOverrides: body.langOverrides || undefined,
        updatedAt: now,
        updatedBy: user.email,
      };
      if (body.resetToDefault === true) {
        delete state.draft.slots[slotId];
        appendAudit(state, user.email, "draft.slot.reset", slotId, "Reset slot to approved baseline asset");
      } else {
        state.draft.slots[slotId] = next;
        appendAudit(
          state,
          user.email,
          next.empty ? "draft.slot.clear" : "draft.slot.update",
          slotId,
          next.empty ? "Cleared slot (empty state)" : `Assigned asset ${next.assetId || "baseline"}`,
        );
      }
      state.draft.updatedAt = now;
      state.draft.updatedBy = user.email;
      state.draft.hasUnpublishedChanges = true;
      await writeStoreState(state);
      return res.status(200).json({ ok: true, draft: state.draft });
    }

    if (action === "update_gallery") {
      const galleryId = String(body.galleryId || "").trim();
      if (!galleryId || !/^[a-z0-9._-]{2,90}$/i.test(galleryId)) {
        return res.status(400).json({ error: "Invalid galleryId." });
      }
      if (body.resetToDefault === true) {
        delete state.draft.galleries[galleryId];
        appendAudit(state, user.email, "draft.gallery.reset", galleryId, "Reset gallery to approved baseline");
      } else {
        const items: GalleryItemEntry[] = Array.isArray(body.items) ? body.items : [];
        const isEmpty = Boolean(body.empty) || items.length === 0;
        state.draft.galleries[galleryId] = {
          galleryId,
          empty: isEmpty,
          items: isEmpty ? [] : items,
          updatedAt: now,
          updatedBy: user.email,
        };
        appendAudit(
          state,
          user.email,
          "draft.gallery.update",
          galleryId,
          isEmpty ? "Cleared gallery (empty state)" : `Updated gallery (${items.length} items)`,
        );
      }
      state.draft.updatedAt = now;
      state.draft.updatedBy = user.email;
      state.draft.hasUnpublishedChanges = true;
      await writeStoreState(state);
      return res.status(200).json({ ok: true, draft: state.draft });
    }

    if (action === "publish") {
      const note = String(body.note || "Published owner media updates").slice(0, 240);
      // Save current published snapshot into revision history for one-click recovery
      state.revisions.unshift({
        revisionId: state.published.revisionId || `rev-${crypto.randomBytes(4).toString("hex")}`,
        createdAt: state.published.updatedAt || now,
        createdBy: state.published.updatedBy || user.email,
        note: `Pre-publish snapshot before: ${note}`,
        snapshot: JSON.parse(JSON.stringify(state.published)),
      });

      const newRevId = `rev-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
      state.published = {
        slots: JSON.parse(JSON.stringify(state.draft.slots)),
        galleries: JSON.parse(JSON.stringify(state.draft.galleries)),
        updatedAt: now,
        updatedBy: user.email,
        revisionId: newRevId,
      };
      state.draft.revisionId = newRevId;
      state.draft.updatedAt = now;
      state.draft.updatedBy = user.email;
      state.draft.hasUnpublishedChanges = false;
      appendAudit(state, user.email, "media.publish", newRevId, note);
      await writeStoreState(state);
      return res.status(200).json({ ok: true, revisionId: newRevId, published: state.published });
    }

    if (action === "discard_draft") {
      state.draft = {
        slots: JSON.parse(JSON.stringify(state.published.slots)),
        galleries: JSON.parse(JSON.stringify(state.published.galleries)),
        updatedAt: now,
        updatedBy: user.email,
        revisionId: state.published.revisionId,
        hasUnpublishedChanges: false,
      };
      appendAudit(state, user.email, "draft.discard", state.published.revisionId, "Discarded unpublished draft changes");
      await writeStoreState(state);
      return res.status(200).json({ ok: true, draft: state.draft });
    }

    if (action === "rollback") {
      const targetRevId = String(body.revisionId || "").trim();
      const publishImmediately = Boolean(body.publishImmediately);
      const rev = state.revisions.find((r) => r.revisionId === targetRevId);
      if (!rev) {
        return res.status(404).json({ error: "Revision not found." });
      }

      if (publishImmediately) {
        state.revisions.unshift({
          revisionId: state.published.revisionId,
          createdAt: state.published.updatedAt,
          createdBy: state.published.updatedBy,
          note: `Auto-backup prior to rollback to ${targetRevId}`,
          snapshot: JSON.parse(JSON.stringify(state.published)),
        });
        const nextRevId = `rev-${Date.now().toString(36)}-rb`;
        state.published = {
          slots: JSON.parse(JSON.stringify(rev.snapshot.slots)),
          galleries: JSON.parse(JSON.stringify(rev.snapshot.galleries)),
          updatedAt: now,
          updatedBy: user.email,
          revisionId: nextRevId,
        };
        state.draft = {
          ...JSON.parse(JSON.stringify(state.published)),
          hasUnpublishedChanges: false,
        };
        appendAudit(state, user.email, "media.rollback.published", targetRevId, `Rolled back live site to ${targetRevId}`);
      } else {
        state.draft = {
          slots: JSON.parse(JSON.stringify(rev.snapshot.slots)),
          galleries: JSON.parse(JSON.stringify(rev.snapshot.galleries)),
          updatedAt: now,
          updatedBy: user.email,
          revisionId: state.published.revisionId,
          hasUnpublishedChanges: true,
        };
        appendAudit(state, user.email, "media.rollback.draft", targetRevId, `Loaded revision ${targetRevId} into draft`);
      }

      await writeStoreState(state);
      return res.status(200).json({ ok: true, published: state.published, draft: state.draft });
    }

    if (action === "update_asset_meta") {
      const assetId = String(body.assetId || "");
      const asset = state.library.find((a) => a.id === assetId);
      if (!asset) return res.status(404).json({ error: "Asset not found." });
      if (body.defaultAlt) asset.defaultAlt = body.defaultAlt;
      if (body.defaultCaption) asset.defaultCaption = body.defaultCaption;
      if (Array.isArray(body.tags)) asset.tags = body.tags.map((t: any) => String(t).trim()).filter(Boolean).slice(0, 12);
      appendAudit(state, user.email, "library.meta.update", assetId, `Updated metadata for ${asset.filename}`);
      await writeStoreState(state);
      return res.status(200).json({ ok: true });
    }

    if (action === "delete_asset") {
      const assetId = String(body.assetId || "");
      const idx = state.library.findIndex((a) => a.id === assetId);
      if (idx === -1) return res.status(404).json({ error: "Asset not found." });
      const usage = buildUsageMap(state)[assetId];
      if (usage && (usage.publishedSlots.length > 0 || usage.draftSlots.length > 0)) {
        return res.status(409).json({
          error: "Asset is currently in use. Remove or replace it from all slots before deleting.",
          usage,
        });
      }
      const [removed] = state.library.splice(idx, 1);
      await deleteBinaryObjects([
        removed.originalPath,
        removed.variants.display,
        removed.variants.desktop || "",
        removed.variants.mobile || "",
        removed.variants.thumb || "",
        removed.variants.poster || "",
      ]);
      appendAudit(state, user.email, "library.asset.delete", assetId, `Deleted ${removed.filename}`);
      await writeStoreState(state);
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: `Unsupported action: ${action}` });
  }

  res.setHeader("Allow", "GET, POST, PATCH");
  return res.status(405).json({ error: "Method not allowed" });
}
