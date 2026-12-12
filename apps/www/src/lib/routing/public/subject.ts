import { Schema } from "effect";

/** The locales whose lessons had the retired subject namespace (`/{locale}/subject/...`). */
export const SubjectLocaleSchema = Schema.Literals(["en", "id"]);

/** A locale whose retired subject lessons redirect to their successors. */
export type SubjectLocale = typeof SubjectLocaleSchema.Type;

/**
 * The static asset that moves each retired subject lesson of one locale, by its
 * content key, to its public path (`readMovedMaps`).
 */
export function subjectMapPath(locale: SubjectLocale) {
  return `/_moved/subject/${locale}.json`;
}
