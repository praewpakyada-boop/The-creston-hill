import { containsExcludedArchitecture } from "../src/data/architecturalAssetPolicy.js";
import { MediaStoreReadError } from "./_media/lib/store.js";
import authHandler from "./_media/handlers/auth.js";
import stateHandler from "./_media/handlers/state.js";
import uploadHandler from "./_media/handlers/upload.js";
import uploadTokenHandler from "./_media/handlers/upload-token.js";
import uploadCompleteHandler from "./_media/handlers/upload-complete.js";
import assetHandler from "./_media/handlers/asset.js";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4.4mb",
    },
  },
};

function resolveEndpoint(req: any): string {
  const q = req?.query?.endpoint;
  if (typeof q === "string" && q.trim()) {
    return q.trim().toLowerCase();
  }
  if (Array.isArray(q) && typeof q[0] === "string" && q[0].trim()) {
    return q[0].trim().toLowerCase();
  }
  try {
    const u = new URL(String(req?.url || ""), "http://localhost");
    const qp = u.searchParams.get("endpoint");
    if (qp) return qp.trim().toLowerCase();
    const m = u.pathname.match(/^\/api\/media\/([^/]+)/i);
    if (m?.[1]) return m[1].trim().toLowerCase();
  } catch {
    // ignore malformed URL
  }
  return "";
}

export default async function handler(req: any, res: any) {
  try {
    return await dispatch(req, res);
  } catch (err) {
    if (!(err instanceof MediaStoreReadError)) throw err;
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({ error: err.message });
  }
}

async function dispatch(req: any, res: any) {
  const endpoint = resolveEndpoint(req);
  if (req.method !== "GET" && endpoint !== "auth" && containsExcludedArchitecture(req.body)) {
    return res.status(422).json({ error: "This architectural asset is excluded from publication." });
  }
  switch (endpoint) {
    case "auth":
      return authHandler(req, res);
    case "state":
      return stateHandler(req, res);
    case "upload":
      return uploadHandler(req, res);
    case "upload-token":
      return uploadTokenHandler(req, res);
    case "upload-complete":
      return uploadCompleteHandler(req, res);
    case "asset":
      return assetHandler(req, res);
    default:
      res.setHeader("Cache-Control", "no-store");
      return res.status(404).json({ error: "Unknown media API endpoint." });
  }
}
