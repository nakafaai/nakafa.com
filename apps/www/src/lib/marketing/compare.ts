import { Array as Arr, Schema, String as Str } from "effect";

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

/** Canonical relative paths for every comparison page, in lexical order. */
export const COMPARE_ROUTES = Arr.map(
  COMPARE_SLUGS,
  (slug) => `/compare/${slug}` as const
);

/** Numbered matrix row keys shared by every comparison page. */
export const COMPARE_MATRIX_KEYS = ["1", "2", "3", "4", "5"] as const;

/** Numbered honest fit bullet keys shared by every comparison verdict card. */
export const COMPARE_FIT_KEYS = ["1", "2", "3"] as const;

const CompareSlugSchema = Schema.Literals(COMPARE_SLUGS);
type CompareSlug = typeof CompareSlugSchema.Type;

const CompareCategorySchema = Schema.Literals(["consumer", "school"]);

const CompareDestinationSchema = Schema.Literals([
  "chat",
  "curricula",
  "pricing",
  "school",
  "school-new",
  "school-pricing",
  "tryout",
]);
export type CompareDestination = typeof CompareDestinationSchema.Type;

const CompareWidgetSchema = Schema.Literals([
  "home-lesson",
  "home-nina",
  "home-tryout",
  "school-exams",
  "school-forum",
  "school-player",
]);
export type CompareWidget = typeof CompareWidgetSchema.Type;

const CompareProfileConfigSchema = Schema.Struct({
  category: CompareCategorySchema,
  competitor: Schema.String,
  primaryDestination: CompareDestinationSchema,
  secondaryDestination: CompareDestinationSchema,
  widgets: Schema.Array(CompareWidgetSchema),
});
type CompareProfileConfig = typeof CompareProfileConfigSchema.Type;

const CompareProfileSchema = Schema.Struct({
  category: CompareCategorySchema,
  competitor: Schema.String,
  primaryDestination: CompareDestinationSchema,
  secondaryDestination: CompareDestinationSchema,
  slug: CompareSlugSchema,
  usesSchoolWidgets: Schema.Boolean,
  widgets: Schema.Array(CompareWidgetSchema),
});
type CompareProfile = typeof CompareProfileSchema.Type;

const COMPARE_PROFILES: Readonly<Record<CompareSlug, CompareProfileConfig>> = {
  "nakafa-school-vs-google-classroom": {
    category: "school",
    competitor: "Google Classroom",
    primaryDestination: "school-new",
    secondaryDestination: "school-pricing",
    widgets: ["school-forum", "school-exams"],
  },
  "nakafa-school-vs-quizizz": {
    category: "school",
    competitor: "Quizizz",
    primaryDestination: "school-new",
    secondaryDestination: "school-pricing",
    widgets: ["school-exams", "school-player"],
  },
  "nakafa-vs-brilliant": {
    category: "consumer",
    competitor: "Brilliant",
    primaryDestination: "curricula",
    secondaryDestination: "pricing",
    widgets: ["home-lesson"],
  },
  "nakafa-vs-cerebrum": {
    category: "consumer",
    competitor: "Cerebrum",
    primaryDestination: "tryout",
    secondaryDestination: "pricing",
    widgets: ["home-tryout"],
  },
  "nakafa-vs-colearn": {
    category: "consumer",
    competitor: "CoLearn",
    primaryDestination: "chat",
    secondaryDestination: "pricing",
    widgets: ["home-nina", "home-lesson"],
  },
  "nakafa-vs-khan-academy": {
    category: "consumer",
    competitor: "Khan Academy",
    primaryDestination: "curricula",
    secondaryDestination: "pricing",
    widgets: ["home-lesson"],
  },
  "nakafa-vs-pahamify": {
    category: "consumer",
    competitor: "Pahamify",
    primaryDestination: "tryout",
    secondaryDestination: "pricing",
    widgets: ["home-tryout", "home-lesson"],
  },
  "nakafa-vs-quipper": {
    category: "consumer",
    competitor: "Quipper",
    primaryDestination: "tryout",
    secondaryDestination: "school",
    widgets: ["home-tryout", "school-exams"],
  },
  "nakafa-vs-ruangguru": {
    category: "consumer",
    competitor: "Ruangguru",
    primaryDestination: "curricula",
    secondaryDestination: "pricing",
    widgets: ["home-lesson", "home-nina"],
  },
};

const decodeCompareSlugOption = Schema.decodeUnknownOption(CompareSlugSchema);

/** Decodes a route slug into a known Nakafa comparison slug. */
export function decodeCompareSlug(slug: string) {
  return decodeCompareSlugOption(slug);
}

/** Reads the structured comparison profile, showcase widgets, and CTA destinations for one slug. */
export function readCompareProfile(slug: CompareSlug): CompareProfile {
  const config = COMPARE_PROFILES[slug];
  return {
    ...config,
    slug,
    usesSchoolWidgets: Arr.some(config.widgets, Str.startsWith("school-")),
  };
}
