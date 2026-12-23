import crypto from "node:crypto";
import { consumeQuota, resolveDurableStore, type DurableJsonStore } from "./_adobe/durableStore.js";
import { clientKeyFromRequest } from "./_media/lib/sessionGuard.js";

export const ENQUIRY_WINDOW_MS = 15 * 60_000;
export type EnquiryLimitDecision =
  | { allowed: true }
  | { allowed: false; reason: "rate_limited"; retryAfterSeconds: number }
  | { allowed: false; reason: "unavailable" };

/** Shared counters use the private media store, with isolated environment prefixes.
 * Only keyed hashes of client addresses are stored. No enquiry data enters counters.
 */
export async function meterEnquiry(
  req: Parameters<typeof clientKeyFromRequest>[0],
  env: NodeJS.ProcessEnv,
  key: Buffer,
  now: number,
  store: DurableJsonStore | null = resolveDurableStore(
    env, env.VERCEL_ENV === "production" ? "enquiry-rate/production" : "enquiry-rate/preview",
  ),
): Promise<EnquiryLimitDecision> {
  if (!store) return { allowed: false, reason: "unavailable" };
  const window = Math.floor(now / ENQUIRY_WINDOW_MS);
  const retryAfterSeconds = Math.max(1, Math.ceil(((window + 1) * ENQUIRY_WINDOW_MS - now) / 1000));
  const client = crypto.createHmac("sha256", key)
    .update("enquiry-client::" + clientKeyFromRequest(req, env)).digest("hex").slice(0, 32);
  try {
    // Charge the global quota first to bound the number of client records created.
    if (!(await consumeQuota(store, `window/${window}/global`, 120, 2 * ENQUIRY_WINDOW_MS)) ||
        !(await consumeQuota(store, `window/${window}/client-${client}`, 5, 2 * ENQUIRY_WINDOW_MS))) {
      return { allowed: false, reason: "rate_limited", retryAfterSeconds };
    }
    return { allowed: true };
  } catch {
    return { allowed: false, reason: "unavailable" };
  }
}
