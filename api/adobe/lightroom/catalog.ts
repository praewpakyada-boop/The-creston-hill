import { getLightroomConfig, parseCookies, parseLightroomJson } from "./_helpers.js";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");

  const { clientId } = getLightroomConfig();
  const cookies = parseCookies(req.headers?.cookie);
  const accessToken = cookies.lr_access_token;

  if (!clientId) {
    res.status(500).json({ connected: false, error: "Lightroom API is not configured." });
    return;
  }

  if (!accessToken) {
    res.status(200).json({ connected: false, catalog: null, albums: [], assets: [] });
    return;
  }

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "X-API-Key": clientId,
  };

  try {
    const catalogRes = await fetch("https://lr.adobe.io/v2/catalog", { headers });
    if (catalogRes.status === 401 || catalogRes.status === 403) {
      res.status(200).json({ connected: false, expired: true, catalog: null, albums: [], assets: [] });
      return;
    }
    if (!catalogRes.ok) {
      const errText = await catalogRes.text().catch(() => "");
      res.status(catalogRes.status).json({
        connected: false,
        error: `Lightroom catalog error (${catalogRes.status}): ${errText.slice(0, 180)}`,
      });
      return;
    }

    const catalogData = parseLightroomJson(await catalogRes.text());
    const catalogId = catalogData.id;
    const albumId = typeof req.query?.albumId === "string" ? req.query.albumId.trim() : "";

    const albumsRes = await fetch(
      `https://lr.adobe.io/v2/catalogs/${encodeURIComponent(catalogId)}/albums?limit=30`,
      { headers },
    );

    const albumsRaw = albumsRes.ok ? parseLightroomJson(await albumsRes.text()) : { resources: [] };

    const allAlbums = (albumsRaw.resources || [])
      .filter((a: any) => a?.payload?.name)
      .map((a: any) => ({
        id: a.id,
        name: a.payload.name,
        subtype: a.subtype || "project",
      }));

    // Strict privacy filter: only expose albums whose name contains "creston" (case-insensitive)
    const albums = allAlbums.filter((a: { id: string; name: string }) => /creston/i.test(a.name));
    const allowedAlbumIds = new Set(albums.map((a: { id: string }) => a.id));

    const effectiveAlbumId =
      albumId && allowedAlbumIds.has(albumId) ? albumId : albums[0]?.id || "";

    let assets: Array<{
      id: string;
      name: string;
      captureDate: string;
      thumbUrl: string;
      previewUrl: string;
    }> = [];

    if (effectiveAlbumId) {
      const assetsRes = await fetch(
        `https://lr.adobe.io/v2/catalogs/${encodeURIComponent(catalogId)}/albums/${encodeURIComponent(effectiveAlbumId)}/assets?embed=asset&limit=18`,
        { headers },
      );
      const assetsRaw = assetsRes.ok ? parseLightroomJson(await assetsRes.text()) : { resources: [] };
      assets = (assetsRaw.resources || [])
        .map((item: any) => {
          const asset = item?.asset || item;
          if (!asset?.id) return null;
          return {
            id: asset.id,
            name:
              asset.payload?.importSource?.fileName ||
              asset.payload?.xmp?.dc?.title ||
              `Lightroom Photo ${String(asset.id).slice(0, 6)}`,
            captureDate: asset.payload?.captureDate || "",
            thumbUrl: `/api/adobe/lightroom/rendition?catalogId=${encodeURIComponent(catalogId)}&assetId=${encodeURIComponent(asset.id)}&size=640`,
            previewUrl: `/api/adobe/lightroom/rendition?catalogId=${encodeURIComponent(catalogId)}&assetId=${encodeURIComponent(asset.id)}&size=1280`,
          };
        })
        .filter(Boolean);
    }

    res.status(200).json({
      connected: true,
      catalog: {
        id: catalogId,
        name: catalogData.payload?.name || "Adobe Lightroom Cloud Catalog",
      },
      selectedAlbumId: effectiveAlbumId,
      albums,
      assets,
    });
  } catch (err) {
    res.status(500).json({
      connected: false,
      error: err instanceof Error ? err.message : "Failed to load Lightroom catalog.",
    });
  }
}
