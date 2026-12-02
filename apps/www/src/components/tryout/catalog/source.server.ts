import type { Ref } from "@confect/core";
import { AppLocaleSchema } from "@nakafa/aksara-contracts/locale";
import tryouts from "@repo/backend/confect/_generated/refs/tryouts";
import { tryoutMetadataArgsValidator } from "@repo/backend/content/tryout/spec";
import { Effect, Option, Schema } from "effect";
import type { Locale } from "use-intl";
import { querySnapshotContentStore } from "@/lib/content/store/query";
import { readPublishedTryoutSectionPage } from "@/lib/content/tryout/catalog";

const TryoutMetadataArgsSchema = Schema.Struct({
  appLocale: AppLocaleSchema,
  kind: tryoutMetadataArgsValidator.kind,
  publicPath: Schema.String,
});
type TryoutMetadataArgs = typeof TryoutMetadataArgsSchema.Type;

/** Expected failure while reading one authenticated try-out page. */
class TryoutCatalogReadError extends Schema.TaggedError<
  TryoutCatalogReadError,
  { readonly brand: unique symbol }
>()("TryoutCatalogReadError", {
  cause: Schema.Unknown,
}) {}

/** Reads exact signed route metadata from the assessment snapshot content store. */
export const readTryoutMetadata = Effect.fn("www.tryout.catalog.readMetadata")(
  function* (args: TryoutMetadataArgs) {
    return yield* querySnapshotContentStore(
      "assessment",
      tryouts.queries.catalog.getMetadata,
      args
    );
  }
);

/**
 * Reads the public country-first try-out catalog. The content store answers for
 * the release. Its revision is the catalog's authored revision, a date the
 * contract keeps as written, not a commit.
 */
export const readTryoutHubPage = Effect.fn("www.tryout.catalog.readHubPage")(
  function* (locale: Locale) {
    const appLocale = AppLocaleSchema.make(locale);
    return yield* querySnapshotContentStore(
      "assessment",
      tryouts.queries.catalog.getHubPage,
      {
        appLocale,
      }
    ).pipe(Effect.mapError((cause) => new TryoutCatalogReadError({ cause })));
  }
);

/**
 * Reads one public country page. The content store answers for the release, so
 * Convex is asked once for each release, locale and path.
 */
export const readTryoutCountryPage = Effect.fn(
  "www.tryout.catalog.readCountryPage"
)(function* (locale: Locale, publicPath: string) {
  const appLocale = AppLocaleSchema.make(locale);
  const page = yield* querySnapshotContentStore(
    "assessment",
    tryouts.queries.catalog.getCountryPage,
    {
      appLocale,
      publicPath,
    }
  ).pipe(Effect.mapError((cause) => new TryoutCatalogReadError({ cause })));
  return Option.fromNullishOr(page);
});

/** Reads one public group page with its tracks. The content store answers for the release. */
export const readTryoutGroupPage = Effect.fn(
  "www.tryout.catalog.readGroupPage"
)(function* (locale: Locale, publicPath: string) {
  return yield* querySnapshotContentStore(
    "assessment",
    tryouts.queries.catalog.getGroupPage,
    {
      appLocale: AppLocaleSchema.make(locale),
      publicPath,
    }
  );
});

/**
 * Reads one public track shell. The content store answers for the release.
 */
export const readTryoutTrackPage = Effect.fn(
  "www.tryout.catalog.readTrackPage"
)(function* (locale: Locale, publicPath: string) {
  return yield* querySnapshotContentStore(
    "assessment",
    tryouts.queries.catalog.getTrackPage,
    {
      appLocale: AppLocaleSchema.make(locale),
      publicPath,
    }
  );
});

/**
 * Reads one window of a track's set list as a visitor, with no session.
 * A visitor window depends only on the assessment snapshot, so the content store
 * serves repeat reads across deploys and isolate traffic without hitting Convex.
 */
export const readTryoutSetList = Effect.fn("www.tryout.catalog.readSetList")(
  function* (args: Ref.Args<typeof tryouts.queries.sets.list>) {
    return yield* querySnapshotContentStore(
      "assessment",
      tryouts.queries.sets.list,
      args
    ).pipe(
      Effect.mapError(
        (cause) =>
          new TryoutCatalogReadError({
            cause,
          })
      )
    );
  }
);

/** Reads one public set page. The content store answers for the release. */
export const readTryoutSetPage = Effect.fn("www.tryout.catalog.readSetPage")(
  function* (locale: Locale, publicPath: string) {
    return yield* querySnapshotContentStore(
      "assessment",
      tryouts.queries.catalog.getSetPage,
      {
        appLocale: AppLocaleSchema.make(locale),
        publicPath,
      }
    );
  }
);

/** Reads one public section page. The content store answers for the release. */
export const readTryoutSectionPage = Effect.fn(
  "www.tryout.catalog.readSectionPage"
)(function* (locale: Locale, publicPath: string) {
  return yield* readPublishedTryoutSectionPage({
    appLocale: AppLocaleSchema.make(locale),
    publicPath,
  });
});
