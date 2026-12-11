/**
 * Owner-only Adobe job service (Lightroom / Firefly) used by server.ts.
 *
 * The browser never chooses an Adobe URL. It names one allowlisted operation
 * and supplies a strictly validated input; the server builds the Adobe request,
 * records which owner submitted the job, and later builds the status URL from
 * the stored Adobe job id. Status lookups use the server-issued job id and only
 * succeed for the session that created the job.
 */
import crypto from "node:crypto";
import { requireAdminSession } from "../_media/lib/auth";
import type { DurableJsonStore } from "./durableStore";

export const ADOBE_MAX_BODY_BYTES = 8 * 1024;
const MAX_URL_LENGTH = 2048;
const MAX_PROMPT_LENGTH = 1024;
const JOB_TTL_MS = 24 * 60 * 60 * 1000;
const ADOBE_ID_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;
const JOB_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const OUTPUT_TYPES = ["image/jpeg", "image/png"] as const;

type Service = "lightroom" | "firefly";

interface OperationSpec {
  service: Service;
  endpoint: string;
  /** Allowed input keys and whether each is required. */
  fields: Record<string, boolean>;
  build(input: Record<string, unknown>): unknown;
}

const externalRef = (href: string) => ({ href, storage: "external" });
const outputSpec = (input: Record<string, unknown>) => [
  { ...externalRef(String(input.outputUrl)), type: String(input.outputType || "image/jpeg") },
];

/**
 * Operations matching the capabilities described in Creative Studio
 * (Lightroom colour harmonisation and Firefly Generative Expand). Destinations
 * are fixed here; nothing in the request can change the host or path.
 */
export const ADOBE_OPERATIONS: Record<string, OperationSpec> = {
  "lightroom.autoTone": {
    service: "lightroom",
    endpoint: "https://image.adobe.io/lrService/autoTone",
    fields: { sourceUrl: true, outputUrl: true, outputType: false },
    build: (input) => ({ inputs: externalRef(String(input.sourceUrl)), outputs: outputSpec(input) }),
  },
  "lightroom.applyPreset": {
    service: "lightroom",
    endpoint: "https://image.adobe.io/lrService/presets",
    fields: { sourceUrl: true, presetUrl: true, outputUrl: true, outputType: false },
    build: (input) => ({
      inputs: { source: externalRef(String(input.sourceUrl)), presets: [externalRef(String(input.presetUrl))] },
      outputs: outputSpec(input),
    }),
  },
  "firefly.expand": {
    service: "firefly",
    endpoint: "https://firefly-api.adobe.io/v3/images/expand-async",
    fields: { sourceUrl: true, width: true, height: true, prompt: false, numVariations: false },
    build: (input) => ({
      image: { source: { url: String(input.sourceUrl) } },
      size: { width: input.width, height: input.height },
      numVariations: input.numVariations ?? 1,
      ...(input.prompt ? { prompt: input.prompt } : {}),
    }),
  },
};

const STATUS_URL: Record<Service, (adobeJobId: string) => string> = {
  lightroom: (id) => `https://image.adobe.io/lrService/status/${id}`,
  firefly: (id) => `https://firefly-api.adobe.io/v3/status/${id}`,
};

export interface AdobeLimits {
  perOwnerPerMinute: number;
  globalPerMinute: number;
  dailyBudget: number;
}

function positiveInt(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(String(raw ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function limitsFromEnv(env: NodeJS.ProcessEnv = process.env): AdobeLimits {
  return {
    perOwnerPerMinute: positiveInt(env.ADOBE_JOB_LIMIT_PER_MINUTE, 10),
    globalPerMinute: positiveInt(env.ADOBE_JOB_GLOBAL_LIMIT_PER_MINUTE, 30),
    dailyBudget: positiveInt(env.ADOBE_JOB_DAILY_BUDGET, 100),
  };
}

/** Extra exact storage hosts (comma-separated, no wildcards). */
export function storageHostsFromEnv(env: NodeJS.ProcessEnv = process.env): string[] {
  return String(env.ADOBE_ALLOWED_STORAGE_HOSTS || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter((h) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(h));
}

export interface AdobeJobDeps {
  store: DurableJsonStore | null;
  fetchImpl: typeof fetch;
  getAccessToken: () => Promise<string>;
  clientId: string;
  limits: AdobeLimits;
  extraStorageHosts?: string[];
  now?: () => number;
  log?: (message: string) => void;
}

export interface AdobeRequest {
  headers?: Record<string, any>;
  body?: unknown;
  query?: Record<string, unknown>;
}

export interface AdobeResponse {
  status: number;
  body: Record<string, unknown>;
}

interface JobRecord {
  owner: string;
  operation: string;
  service: Service;
  adobeJobId: string;
  createdAt: number;
}

class ValidationError extends Error {}

const reply = (status: number, body: Record<string, unknown>): AdobeResponse => ({ status, body });
const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

function isIpLiteral(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[") || host.includes(":");
}

/** Only HTTPS object-storage URLs on approved hosts may be handed to Adobe. */
export function validateStorageUrl(raw: unknown, field: string, extraHosts: string[] = []): string {
  if (typeof raw !== "string" || !raw || raw.length > MAX_URL_LENGTH) {
    throw new ValidationError(`${field} must be an HTTPS storage URL.`);
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ValidationError(`${field} must be an HTTPS storage URL.`);
  }
  const host = url.hostname.toLowerCase();
  const approved =
    (/^[a-z0-9-]+\.(private|public)\.blob\.vercel-storage\.com$/.test(host) ||
      extraHosts.includes(host)) &&
    !isIpLiteral(host);
  if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443") || !approved) {
    throw new ValidationError(`${field} must point to an approved storage host.`);
  }
  return url.toString();
}

function validateInput(spec: OperationSpec, input: unknown, extraHosts: string[]): Record<string, unknown> {
  if (!isPlainObject(input)) throw new ValidationError("input must be an object.");
  for (const key of Object.keys(input)) {
    if (!(key in spec.fields)) throw new ValidationError(`Unexpected input field: ${key.slice(0, 40)}`);
  }
  for (const [key, required] of Object.entries(spec.fields)) {
    if (required && input[key] === undefined) throw new ValidationError(`Missing input field: ${key}`);
  }
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (key.endsWith("Url")) out[key] = validateStorageUrl(value, key, extraHosts);
    else if (key === "outputType") {
      if (!OUTPUT_TYPES.includes(value as (typeof OUTPUT_TYPES)[number])) {
        throw new ValidationError("outputType must be image/jpeg or image/png.");
      }
      out[key] = value;
    } else if (key === "width" || key === "height") {
      if (!Number.isInteger(value) || (value as number) < 256 || (value as number) > 4096) {
        throw new ValidationError(`${key} must be an integer between 256 and 4096.`);
      }
      out[key] = value;
    } else if (key === "numVariations") {
      if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > 4) {
        throw new ValidationError("numVariations must be an integer between 1 and 4.");
      }
      out[key] = value;
    } else if (key === "prompt") {
      if (typeof value !== "string" || value.length > MAX_PROMPT_LENGTH || /[\u0000-\u001f\u007f]/.test(value)) {
        throw new ValidationError("prompt must be plain text up to 1024 characters.");
      }
      out[key] = value.trim();
    }
  }
  return out;
}

function ownerKey(sub: string): string {
  return crypto.createHash("sha256").update(sub.toLowerCase()).digest("hex").slice(0, 32);
}

/** Atomically adds one to a counter; false when over `limit` or on persistent write contention. */
async function consume(store: DurableJsonStore, key: string, limit: number): Promise<boolean> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await store.read<{ count: number }>(key);
    const count = current?.value.count ?? 0;
    if (count >= limit) return false;
    if (await store.write(key, { count: count + 1 }, { etag: current?.etag ?? null })) return true;
  }
  return false; // fail closed
}

async function meter(store: DurableJsonStore, owner: string, limits: AdobeLimits, now: number): Promise<string | null> {
  const minute = Math.floor(now / 60_000);
  const day = new Date(now).toISOString().slice(0, 10);
  if (!(await consume(store, `rate/${minute}/owner-${owner}`, limits.perOwnerPerMinute))) return "rate";
  if (!(await consume(store, `rate/${minute}/global`, limits.globalPerMinute))) return "rate";
  if (!(await consume(store, `budget/${day}`, limits.dailyBudget))) return "budget";
  return null;
}

function authenticate(req: AdobeRequest, deps: AdobeJobDeps): string | AdobeResponse {
  const user = requireAdminSession(req);
  if (!user) return reply(401, { detail: "Owner authentication required." });
  if (!deps.store) return reply(503, { detail: "Adobe jobs are unavailable: shared job storage is not configured." });
  if (!deps.clientId) return reply(503, { detail: "Adobe integration is not configured." });
  return user.email;
}

function extractAdobeJobId(service: Service, payload: any): string | null {
  if (service === "firefly") {
    const id = typeof payload?.jobId === "string" ? payload.jobId : "";
    return ADOBE_ID_PATTERN.test(id) ? id : null;
  }
  const href = typeof payload?._links?.self?.href === "string" ? payload._links.self.href : "";
  const match = /^https:\/\/image\.adobe\.io\/lrService\/status\/([A-Za-z0-9_-]{8,128})$/.exec(href);
  return match ? match[1] : null;
}

export async function submitAdobeJob(req: AdobeRequest, deps: AdobeJobDeps): Promise<AdobeResponse> {
  const auth = authenticate(req, deps);
  if (typeof auth !== "string") return auth;
  const store = deps.store as DurableJsonStore;
  const now = (deps.now ?? Date.now)();

  const body = req.body;
  let size = 0;
  try {
    size = Buffer.byteLength(JSON.stringify(body ?? null), "utf8");
  } catch {
    return reply(400, { detail: "Malformed request body." });
  }
  if (size > ADOBE_MAX_BODY_BYTES) return reply(413, { detail: "Request body is too large." });
  if (!isPlainObject(body)) return reply(400, { detail: "Request body must be a JSON object." });
  for (const key of Object.keys(body)) {
    if (key !== "operation" && key !== "input") return reply(400, { detail: "Unexpected request field." });
  }
  const operation = typeof body.operation === "string" ? body.operation : "";
  const spec = Object.prototype.hasOwnProperty.call(ADOBE_OPERATIONS, operation) ? ADOBE_OPERATIONS[operation] : null;
  if (!spec) return reply(400, { detail: "Unsupported Adobe operation." });

  let input: Record<string, unknown>;
  try {
    input = validateInput(spec, body.input, deps.extraStorageHosts ?? []);
  } catch (err) {
    if (err instanceof ValidationError) return reply(400, { detail: err.message });
    throw err;
  }

  const owner = ownerKey(auth);
  let denied: string | null;
  try {
    denied = await meter(store, owner, deps.limits, now);
  } catch {
    return reply(503, { detail: "Adobe job metering is unavailable. Please retry later." });
  }
  if (denied === "rate") return reply(429, { detail: "Too many Adobe job requests. Please wait a minute." });
  if (denied === "budget") return reply(429, { detail: "Today's Adobe processing budget has been used." });

  try {
    const token = await deps.getAccessToken();
    const apiRes = await deps.fetchImpl(spec.endpoint, {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: `Bearer ${token}`,
        "x-api-key": deps.clientId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(spec.build(input)),
    });
    const payload = await apiRes.json().catch(() => null);
    if (!apiRes.ok) {
      deps.log?.(`[adobe] ${operation} rejected by Adobe (${apiRes.status})`);
      return reply(502, { detail: "Adobe rejected the job request." });
    }
    const adobeJobId = extractAdobeJobId(spec.service, payload);
    if (!adobeJobId) {
      deps.log?.(`[adobe] ${operation} returned no recognisable job id`);
      return reply(502, { detail: "Adobe returned an unexpected response." });
    }
    const jobId = crypto.randomUUID();
    const record: JobRecord = { owner, operation, service: spec.service, adobeJobId, createdAt: now };
    if (!(await store.write(`job/${jobId}`, record, { etag: null }))) {
      return reply(503, { detail: "Could not record the Adobe job. Please retry." });
    }
    return reply(202, { jobId, operation, status: "submitted" });
  } catch (err) {
    deps.log?.(`[adobe] ${operation} failed: ${err instanceof Error ? err.name : "error"}`);
    return reply(502, { detail: "Adobe API request failed." });
  }
}

function normaliseStatus(service: Service, payload: any): { status: string; outputs: string[] } {
  const raw =
    typeof payload?.status === "string"
      ? payload.status
      : typeof payload?.outputs?.[0]?.status === "string"
        ? payload.outputs[0].status
        : "unknown";
  const outputs: string[] = [];
  if (service === "firefly" && Array.isArray(payload?.result?.outputs)) {
    for (const item of payload.result.outputs.slice(0, 4)) {
      const url = item?.image?.url;
      if (typeof url === "string" && url.startsWith("https://")) outputs.push(url);
    }
  }
  return { status: String(raw).toLowerCase().slice(0, 32), outputs };
}

export async function getAdobeJobStatus(req: AdobeRequest, deps: AdobeJobDeps): Promise<AdobeResponse> {
  const auth = authenticate(req, deps);
  if (typeof auth !== "string") return auth;
  const store = deps.store as DurableJsonStore;
  const now = (deps.now ?? Date.now)();

  const query = req.query ?? {};
  for (const key of Object.keys(query)) {
    if (key !== "jobId") return reply(400, { detail: "Unexpected query parameter." });
  }
  const jobId = typeof query.jobId === "string" ? query.jobId : "";
  if (!JOB_ID_PATTERN.test(jobId)) return reply(400, { detail: "Invalid job id." });

  let record: JobRecord | undefined;
  try {
    record = (await store.read<JobRecord>(`job/${jobId}`))?.value;
  } catch {
    return reply(503, { detail: "Adobe job storage is unavailable. Please retry later." });
  }
  // Unknown, expired and other owners' jobs are indistinguishable to the caller.
  if (!record || record.owner !== ownerKey(auth) || now - record.createdAt > JOB_TTL_MS) {
    return reply(404, { detail: "Job not found." });
  }
  if (!ADOBE_ID_PATTERN.test(record.adobeJobId) || !(record.service in STATUS_URL)) {
    return reply(404, { detail: "Job not found." });
  }

  try {
    const owner = ownerKey(auth);
    const minute = Math.floor(now / 60_000);
    // Status polls are metered separately from job submissions (they do not consume the daily budget).
    if (!(await consume(store, `rate/${minute}/status-${owner}`, deps.limits.perOwnerPerMinute * 6))) {
      return reply(429, { detail: "Too many status requests. Please wait a minute." });
    }
    const token = await deps.getAccessToken();
    const apiRes = await deps.fetchImpl(STATUS_URL[record.service](record.adobeJobId), {
      redirect: "error",
      headers: { Authorization: `Bearer ${token}`, "x-api-key": deps.clientId },
    });
    const payload = await apiRes.json().catch(() => null);
    if (!apiRes.ok) return reply(502, { detail: "Adobe job status is unavailable." });
    return reply(200, { jobId, operation: record.operation, ...normaliseStatus(record.service, payload) });
  } catch {
    return reply(502, { detail: "Adobe job status check failed." });
  }
}
