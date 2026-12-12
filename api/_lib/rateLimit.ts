/**
 * Small in-memory fixed-window rate limiter for the standalone server
 * (server.ts). Limits are per process: adequate for a single self-hosted
 * instance; a multi-instance deployment needs a shared store instead.
 */
export interface RateLimiterOptions {
  windowMs: number;
  perClient: number;
  global: number;
  maxTrackedClients?: number;
}

export interface RateLimiter {
  /** Returns true and consumes one unit when the request is within limits. */
  take(clientKey: string, now?: number): boolean;
}

export function createRateLimiter(opts: RateLimiterOptions): RateLimiter {
  const maxTracked = opts.maxTrackedClients ?? 5000;
  let windowStart = 0;
  let globalCount = 0;
  const clients = new Map<string, number>();
  return {
    take(clientKey: string, now = Date.now()) {
      if (now - windowStart >= opts.windowMs) {
        windowStart = now;
        globalCount = 0;
        clients.clear();
      }
      if (globalCount >= opts.global) return false;
      const key = clientKey || "unknown";
      const used = clients.get(key) ?? 0;
      if (used >= opts.perClient) return false;
      if (!clients.has(key) && clients.size >= maxTracked) return false;
      clients.set(key, used + 1);
      globalCount += 1;
      return true;
    },
  };
}

/** Concurrency guard: at most `max` operations in flight. */
export function createConcurrencyGuard(max: number) {
  let active = 0;
  return {
    tryAcquire(): boolean {
      if (active >= max) return false;
      active += 1;
      return true;
    },
    release(): void {
      active = Math.max(0, active - 1);
    },
  };
}
