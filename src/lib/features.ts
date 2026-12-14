// Per-merchant feature switches, stored as JSON on Merchant.features.
// A missing key takes its default below (payment methods default OFF, everything else ON).
import { z } from "zod";

export const FEATURES = [
  { key: "zelle", default: false, nav: [] },
  { key: "usdCash", default: false, nav: [] },
  { key: "extraDrops", default: true, nav: [] },
] as const;

export type FeatureKey = (typeof FEATURES)[number]["key"];
export type Features = Record<FeatureKey, boolean>;

const schema = z.record(z.boolean());

/** Stored JSON → every feature with its effective on/off value. */
export function readFeatures(raw: unknown): Features {
  const parsed = schema.safeParse(raw ?? {});
  const stored = parsed.success ? parsed.data : {};
  return Object.fromEntries(FEATURES.map((f) => [f.key, stored[f.key] ?? f.default])) as Features;
}

/** Sidebar keys hidden because their feature is off. */
export function hiddenNavKeys(features: Features): string[] {
  return FEATURES.filter((f) => !features[f.key]).flatMap((f) => [...f.nav]);
}
