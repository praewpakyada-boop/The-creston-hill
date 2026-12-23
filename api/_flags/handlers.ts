import { verifyAccess, version } from "flags";
import { requireAdminSession, getAuthConfig } from "../_media/lib/auth.js";
import { isSiteGateUnlocked } from "../_site-gate/handlers.js";
import { getProviderData, resolveCandidateFlags } from "./register.js";

export interface FlagRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}
export interface FlagResponse {
  setHeader(name: string, value: string): unknown;
  status(code: number): { json(body: unknown): unknown };
}
function secure(res: FlagResponse) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Vary", "Authorization, Cookie");
}
type Verify = (header: string | undefined) => Promise<boolean>;
export async function discoveryHandler(req: FlagRequest, res: FlagResponse, verify: Verify = verifyAccess) {
  secure(res);
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json(null);
  }
  const header = req.headers?.authorization;
  try {
    if (typeof header !== "string" || !(await verify(header))) return res.status(401).json(null);
    res.setHeader("x-flags-sdk-version", version);
    return res.status(200).json(getProviderData());
  } catch {
    return res.status(401).json(null);
  }
}
export async function isVerifiedOwner(req: FlagRequest): Promise<boolean> {
  if (!isSiteGateUnlocked(req)) return false;
  try {
    const owner = await requireAdminSession(req);
    return owner?.role === "owner" && owner.email === getAuthConfig().email;
  } catch {
    return false;
  }
}
export async function ownerFlagsHandler(
  req: FlagRequest,
  res: FlagResponse,
  authorise = isVerifiedOwner,
  resolve = resolveCandidateFlags,
) {
  secure(res);
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (process.env.VERCEL_ENV !== "preview") return res.status(404).json({ error: "Not found" });
  try {
    if (!(await authorise(req))) return res.status(401).json({ error: "Owner authorization required" });
  } catch {
    return res.status(401).json({ error: "Owner authorization required" });
  }
  const values = await resolve(true);
  return res.status(200).json({ values, environment: "preview", productionHold: true });
}
