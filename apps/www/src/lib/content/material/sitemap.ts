import type { Ref } from "@confect/core";
import "@tanstack/react-start/server-only";
import { AppLocaleSchema } from "@nakafa/aksara-contracts/locale";
import contentRelease from "@repo/backend/confect/_generated/refs/contentRelease";
import { MATERIAL_SITEMAP_BUCKET_LIMIT } from "@repo/backend/confect/contentRelease/material/limits";
import { Array as Arr, Effect, Option, Order, Result } from "effect";
import type { Locale } from "use-intl";
import {
  deriveMaterialTopicRoutes,
  readMaterialTopicPath,
} from "@/lib/content/material/topic";
import type { ActiveContentReleaseId } from "@/lib/content/published/active";
import { PublishedProjectionError } from "@/lib/content/published/errors";
import { decodeContentRelease } from "@/lib/content/published/release";
import {
  queryContentStore,
  queryPinnedContentStore,
} from "@/lib/content/store/query";
import { groupSitemapBuckets } from "@/lib/sitemap/partition";

/** Reads non-empty material sitemap partitions for one localized catalog. */
export const readPublishedMaterialBuckets = Effect.fn(
  "www.materials.readSitemapBuckets"
)(function* (locale: Locale, release?: ActiveContentReleaseId) {
  const appLocale = AppLocaleSchema.make(locale);
  const result = yield* queryPinnedContentStore(
    release,
    contentRelease.material.sitemapBuckets,
    { appLocale }
  );
  const activeReleaseId = yield* decodeContentRelease(result.activeReleaseId, {
    appLocale,
    publicPath: "materials",
  });
  if (!result.managed || activeReleaseId === null) {
    return yield* new PublishedProjectionError({
      appLocale,
      publicPath: "sitemap.xml",
    });
  }
  return {
    activeReleaseId,
    buckets: result.buckets,
    materialCount: result.materialCount,
  };
});

/** Reads one complete verified material sitemap partition. */
export const readPublishedMaterialSitemap = Effect.fn(
  "www.materials.readSitemapPage"
)(function* (
  locale: Locale,
  bucket: Ref.Args<typeof contentRelease.material.sitemapPage>["bucket"]
) {
  const appLocale = AppLocaleSchema.make(locale);
  return yield* queryContentStore(contentRelease.material.sitemapPage, {
    appLocale,
    bucket,
  });
});

/**
 * Reads every lesson route of one locale across its material sitemap buckets,
 * grouping batches identically to the sitemap partitions so each read shares
 * the content store entry already cached for that release.
 */
const readPublishedMaterialLessonRoutes = Effect.fn(
  "www.materials.readSitemapLessons"
)(function* (locale: Locale) {
  const appLocale = AppLocaleSchema.make(locale);
  const { buckets } = yield* readPublishedMaterialBuckets(locale);
  const batches = Arr.flatMap(groupSitemapBuckets(buckets), (partition) =>
    Arr.chunksOf(partition, MATERIAL_SITEMAP_BUCKET_LIMIT)
  );
  const pages = yield* Effect.forEach(
    batches,
    (batch) => readPublishedMaterialSitemap(locale, batch),
    { concurrency: 2 }
  );
  const routes = yield* Effect.forEach(pages, (page) =>
    page === null
      ? Effect.fail(
          new PublishedProjectionError({
            appLocale,
            publicPath: "materials",
          })
        )
      : Effect.succeed(page.routes)
  );
  return Arr.flatten(routes);
});

/** Reads the unique, canonically sorted topic hub sitemap routes for one locale. */
export const readPublishedMaterialTopics = Effect.fn(
  "www.materials.readSitemapTopics"
)(function* (locale: Locale) {
  const lessons = yield* readPublishedMaterialLessonRoutes(locale);
  return deriveMaterialTopicRoutes(lessons);
});

/**
 * Finds the deterministic lead lesson public path belonging to one topic path
 * (`{namespace}/{subject}/{topic}`), or none when no published lesson exists.
 */
export const readPublishedMaterialTopicLead = Effect.fn(
  "www.materials.readTopicLead"
)(function* (locale: Locale, topicPath: string) {
  const lessons = yield* readPublishedMaterialLessonRoutes(locale);
  const matching = Arr.filterMap(lessons, (lesson) =>
    Option.exists(
      readMaterialTopicPath(lesson.publicPath),
      (parent) => parent === topicPath
    )
      ? Result.succeed(lesson.publicPath)
      : Result.failVoid
  );
  return Arr.head(Arr.sort(matching, Order.String));
});
