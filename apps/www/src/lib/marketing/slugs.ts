/** Public slugs for bespoke consumer feature pages under `/{locale}/features/*`, in lexical order. */
export const CONSUMER_FEATURE_SLUGS = [
  "3d-labs",
  "ai-tutor",
  "curriculum",
  "for-parents",
  "practice",
  "tryout",
] as const;

/** One consumer feature slug under `/{locale}/features/*`. */
export type ConsumerFeatureSlug = (typeof CONSUMER_FEATURE_SLUGS)[number];

/** Public slugs for bespoke Nakafa School capability pages under `/{locale}/school/*`, in lexical order. */
export const SCHOOL_CAPABILITY_SLUGS = [
  "classroom",
  "exams",
  "insight",
  "parents",
  "reports",
  "security",
] as const;

/** One Nakafa School capability slug under `/{locale}/school/*`. */
export type SchoolCapabilitySlug = (typeof SCHOOL_CAPABILITY_SLUGS)[number];

/** Public slugs for buyer-intent comparison pages under `/{locale}/compare/{slug}`, in lexical order. */
export const COMPARE_SLUGS = [
  "nakafa-school-vs-google-classroom",
  "nakafa-school-vs-quizizz",
  "nakafa-vs-brilliant",
  "nakafa-vs-cerebrum",
  "nakafa-vs-colearn",
  "nakafa-vs-khan-academy",
  "nakafa-vs-pahamify",
  "nakafa-vs-quipper",
  "nakafa-vs-ruangguru",
] as const;

/** One buyer-intent comparison slug under `/{locale}/compare/{slug}`. */
export type CompareSlug = (typeof COMPARE_SLUGS)[number];
