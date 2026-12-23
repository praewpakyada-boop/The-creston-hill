import { createClient } from "@vercel/flags-core";
import type { ProviderData } from "flags";

export const FLAG_REGISTER = {
  "heritage-editorial-v4": "Heritage Editorial revision 04 candidate",
  "immersive-entrance": "Immersive entrance candidate",
  "cinematic-hero": "Cinematic hero candidate",
  "interactive-masterplan-v2": "Interactive masterplan version 2 candidate",
  "architecture-gallery-v2": "Architecture gallery version 2 candidate",
  "editorial-motion": "Editorial motion candidate",
  "private-viewing-v2": "Private viewing version 2 candidate",
  "enquiry-v2": "Enquiry version 2 candidate",
  "owner-editor": "Owner editor candidate",
  "owner-operations": "Owner operations candidate"
} as const;
export type FeatureKey = keyof typeof FLAG_REGISTER;
export type FeatureValues = Record<FeatureKey, boolean>;
export const FEATURE_KEYS = Object.freeze(Object.keys(FLAG_REGISTER) as FeatureKey[]);
type Evaluate = (key: FeatureKey) => Promise<unknown>;

export function defaults(): FeatureValues {
  return Object.fromEntries(FEATURE_KEYS.map(key => [key, false])) as FeatureValues;
}

export function getProviderData(): ProviderData {
  return {
    definitions: Object.fromEntries(FEATURE_KEYS.map(key => [key, {
      description: FLAG_REGISTER[key],
      options: [{ value: false, label: "Baseline" }, { value: true, label: "Candidate" }],
    }])),
    hints: [],
  };
}

// Explicit OIDC client. Never accept an SDK key from a browser or request.
let client: ReturnType<typeof createClient> | undefined;
async function evaluateOidc(key: FeatureKey): Promise<unknown> {
  if (process.env.FLAGS) return false;
  client ??= createClient(undefined, { stream: { initTimeoutMs: 2500 }, polling: { intervalMs: 60000, initTimeoutMs: 2500 } });
  const result = await client.evaluate(key, false);
  return result.value;
}

/** Candidates can be evaluated only in Vercel Preview, for a verified owner.
 * These values never replace the publication, media, or authorization gates.
 */
export async function resolveCandidateFlags(
  authorisedOwner: boolean,
  environment = process.env.VERCEL_ENV,
  evaluate: Evaluate = evaluateOidc,
): Promise<FeatureValues> {
  const values = defaults();
  if (environment !== "preview" || !authorisedOwner) return values;
  await Promise.all(FEATURE_KEYS.map(async key => {
    try {
      values[key] = (await evaluate(key)) === true;
    } catch {
      values[key] = false;
    }
  }));
  return values;
}
