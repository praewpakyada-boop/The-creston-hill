import crypto from "node:crypto";
import { resolveDurableStore, type DurableJsonStore } from "./_adobe/durableStore.js";
import { clientKeyFromRequest } from "./_media/lib/sessionGuard.js";

export const ENQUIRY_WINDOW_MS = 15 * 60_000;
export type EnquiryLimitDecision =
  | { allowed: true }
  | { allowed: false; reason: "rate_limited"; retryAfterSeconds: number }
  | { allowed: false; reason: "unavailable" };

interface WindowQuota {
  window: number;
  count: number;
  clients: Record<string, number>;
}

function validQuota(value: WindowQuota): boolean {
  return Number.isSafeInteger(value?.window) && Number.isSafeInteger(value.count) &&
    value.count >= 0 && value.count <= 120 && value.clients !== null &&
    typeof value.clients === "object" && !Array.isArray(value.clients) &&
    Object.entries(value.clients).every(([id, count]) =>
      /^[a-f0-9]{32}$/.test(id) && Number.isSafeInteger(count) && count > 0 && count <= 5) &&
    Object.values(value.clients).reduce((sum, count) => sum + count, 0) === value.count;
}

/** One bounded counter object per environment, stored in the private media store.
 * Client identifiers are keyed per window. No enquiry payload enters the counter.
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
    .update(`enquiry-client::${window}::${clientKeyFromRequest(req, env)}`).digest("hex").slice(0, 32);
  try {
    for (let attempt = 0; attempt < 8; attempt++) {
      const current = await store.read<WindowQuota>("window/current");
      if (current && (!validQuota(current.value) || current.value.window > window)) {
        return { allowed: false, reason: "unavailable" };
      }
      const quota: WindowQuota = current?.value.window === window
        ? current.value : { window, count: 0, clients: {} };
      if (quota.count >= 120 || (quota.clients[client] ?? 0) >= 5) {
        return { allowed: false, reason: "rate_limited", retryAfterSeconds };
      }
      const next: WindowQuota = {
        window, count: quota.count + 1,
        clients: { ...quota.clients, [client]: (quota.clients[client] ?? 0) + 1 },
      };
      if (await store.write("window/current", next, { etag: current?.etag ?? null, ttlMs: 2 * ENQUIRY_WINDOW_MS })) {
        return { allowed: true };
      }
    }
    return { allowed: false, reason: "unavailable" };
  } catch {
    return { allowed: false, reason: "unavailable" };
  }
}
