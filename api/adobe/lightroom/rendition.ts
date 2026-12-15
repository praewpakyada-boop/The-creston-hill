import { getLightroomConfig, parseCookies } from "./_helpers.js";

const ALLOWED_SIZES = new Set(["thumbnail2x", "640", "1280", "2048"]);

export default async function handler(req: any, res: any) {
  const { clientId } = getLightroomConfig();
  const cookies = parseCookies(req.headers?.cookie);
  const accessToken = cookies.lr_access_token;

  if (!clientId || !accessToken) {
    res.status(401).end("Unauthorized");
    return;
  }

  const catalogId = typeof req.query?.catalogId === "string" ? req.query.catalogId.trim() : "";
  const assetId = typeof req.query?.assetId === "string" ? req.query.assetId.trim() : "";
  const requestedSize = typeof req.query?.size === "string" ? req.query.size.trim() : "1280";
  const size = ALLOWED_SIZES.has(requestedSize) ? requestedSize : "1280";

  if (!catalogId || !assetId) {
    res.status(400).end("Missing catalogId or assetId");
    return;
  }

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "X-API-Key": clientId,
  };

  const fallbackOrder =
    size === "1280" ? ["1280", "640", "thumbnail2x"] : [size, "thumbnail2x"];

  try {
    for (const candidate of fallbackOrder) {
      const url = `https://lr.adobe.io/v2/catalogs/${encodeURIComponent(catalogId)}/assets/${encodeURIComponent(assetId)}/renditions/${candidate}`;
      const imgRes = await fetch(url, { headers });
      if (imgRes.ok) {
        const contentType = imgRes.headers.get("content-type") || "image/jpeg";
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "private, max-age=3600");
        res.status(200).send(buffer);
        return;
      }
    }
    res.status(404).end("Rendition not available");
  } catch {
    res.status(502).end("Failed to fetch Lightroom rendition");
  }
}
