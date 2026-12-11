import assert from "node:assert/strict";
import test from "node:test";
import { createConcurrencyGuard, createRateLimiter } from "../api/_lib/rateLimit.ts";

test("per-client and global limits apply within a window and reset after it", () => {
  const rl = createRateLimiter({ windowMs: 1000, perClient: 2, global: 3 });
  assert.equal(rl.take("a", 0), true);
  assert.equal(rl.take("a", 1), true);
  assert.equal(rl.take("a", 2), false, "per-client limit");
  assert.equal(rl.take("b", 3), true);
  assert.equal(rl.take("c", 4), false, "global limit");
  assert.equal(rl.take("a", 1000), true, "new window");
});

test("concurrency guard caps in-flight work", () => {
  const g = createConcurrencyGuard(1);
  assert.equal(g.tryAcquire(), true);
  assert.equal(g.tryAcquire(), false);
  g.release();
  assert.equal(g.tryAcquire(), true);
});
