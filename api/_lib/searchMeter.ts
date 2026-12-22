/**
 * Shared metering for paid Gemini search grounding (Vercel Security Review #12).
 *
 * Counters live in the shared durable store (private Vercel Blob with ETag
 * compare-and-swap when deployed), so limits hold across every server
 * instance, not per process. Client identifiers are hashed before storage.
 * A deployed runtime without shared storage, a storage error, or persistent
 * write contention all deny the paid call (local results are still served).
 */
import crypto from "node:crypto";
import { consumeQuota, type DurableJsonStore } from "../_adobe/durableStore";

export interface SearchLimits {
  perClientPerMinute: number;
  globalPerMinute: number;
  dailyBudget: number;
}

export type SearchMeterDecision = "allowed" | "rate_limited" | "budget_exhausted" | "unavailable";

function positiveInt(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function searchLimitsFromEnv(env: NodeJS.ProcessEnv = process.env): SearchLimits {
  return {
    perClientPerMinute: positiveInt(env.SEARCH_RATE_LIMIT_PER_MINUTE, 6),
    globalPerMinute: positiveInt(env.SEARCH_GLOBAL_LIMIT_PER_MINUTE, 60),
    dailyBudget: positiveInt(env.SEARCH_DAILY_BUDGET, 500),
  };
}

export function hashClient(clientKey: string): string {
  return crypto.createHash("sha256").update(`search-client::${clientKey || "unknown"}`).digest("hex").slice(0, 32);
}

export async function meterSearch(
  store: DurableJsonStore | null,
  clientKey: string,
  limits: SearchLimits,
  now = Date.now(),
): Promise<SearchMeterDecision> {
  if (!store) return "unavailable";
  const minute = Math.floor(now / 60_000);
  const day = new Date(now).toISOString().slice(0, 10);
  try {
    if (!(await consumeQuota(store, `rate/${minute}/client-${hashClient(clientKey)}`, limits.perClientPerMinute, 2 * 60_000))) {
      return "rate_limited";
    }
    if (!(await consumeQuota(store, `rate/${minute}/global`, limits.globalPerMinute, 2 * 60_000))) return "rate_limited";
    if (!(await consumeQuota(store, `budget/${day}`, limits.dailyBudget, 2 * 24 * 60 * 60_000))) return "budget_exhausted";
    return "allowed";
  } catch {
    return "unavailable";
  }
}
