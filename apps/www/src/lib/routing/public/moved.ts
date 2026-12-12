import { AppLocaleSchema } from "@nakafa/aksara-contracts/locale";
import { MATERIAL_SITEMAP_BUCKET_LIMIT } from "@repo/backend/confect/contentRelease/material/limits";
import type { Locale } from "@repo/internationalization/src/locale";
import { Array as Arr, Effect, Record as Rec, Schema } from "effect";
import {
  readPublishedMaterialBuckets,
  readPublishedMaterialSitemap,
} from "@/lib/content/material/sitemap";
import { PublishedProjectionError } from "@/lib/content/published/errors";
import {
  SubjectLocaleSchema,
  subjectMapPath,
} from "@/lib/routing/public/subject";

/**
 * One map of the static release that moves an old address of a locale to the
 * public path of its successor, without the locale: the build writes it, and the
 * Worker reads it when an address matches no page.
 */
export const MovedMapJson = Schema.fromJsonString(
  Schema.Record(Schema.String, Schema.String)
);

/** The asset that moves each former lesson path of one locale to the lesson that succeeds it. */
export function lessonMapPath(locale: Locale) {
  return `/_moved/lesson/${locale}.json`;
}

/** Encodes one moved map as the text of its asset. */
const movedAsset = Effect.fn("www.routing.moved.asset")(function* (
  assetPath: string,
  entries: readonly (readonly [string, string])[]
) {
  return {
    path: assetPath.slice(1),
    text: yield* Schema.encodeEffect(MovedMapJson)(Rec.fromEntries(entries)),
  };
});

/**
 * Reads every lesson of one locale's active release once, as the material
 * sitemap lists it, and writes the locale's moved maps: each former path of a
 * retired lesson to the lesson that succeeds it, and, in a locale of the
 * retired subject namespace, each lesson's content key to its public path. A
 * former path is only ever a redirect: the sitemap lists public paths alone.
 */
export const readMovedMaps = Effect.fn("www.routing.moved.maps")(function* (
  locale: Locale
) {
  const { buckets } = yield* readPublishedMaterialBuckets(locale);
  const pages = yield* Effect.forEach(
    Arr.chunksOf(buckets, MATERIAL_SITEMAP_BUCKET_LIMIT),
    (batch) => readPublishedMaterialSitemap(locale, batch),
    { concurrency: 2 }
  );
  const routes = yield* Effect.forEach(pages, (page) =>
    page === null
      ? Effect.fail(
          new PublishedProjectionError({
            appLocale: AppLocaleSchema.make(locale),
            publicPath: lessonMapPath(locale),
          })
        )
      : Effect.succeed(page.routes)
  );
  const lessons = Arr.flatten(routes);
  const successors = yield* movedAsset(
    lessonMapPath(locale),
    Arr.flatMap(lessons, ({ formerPaths, publicPath }) =>
      Arr.map(formerPaths, (formerPath) => [formerPath, publicPath] as const)
    )
  );
  if (!Schema.is(SubjectLocaleSchema)(locale)) {
    return [successors];
  }
  const subjects = yield* movedAsset(
    subjectMapPath(locale),
    Arr.map(
      lessons,
      ({ contentKey, publicPath }) => [contentKey, publicPath] as const
    )
  );
  return [successors, subjects];
});
