import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/contentRelease/article.spec";
import { articleLayer } from "@repo/backend/content/article/confect";
import {
  readArticleBucket,
  readCategoryArticles,
  readLatestArticles,
} from "@repo/backend/content/article/discovery";
import {
  readArticleDelivery,
  readArticleModel,
} from "@repo/backend/content/article/model";
import {
  readArticlePage,
  readCategoryPage,
} from "@repo/backend/content/article/read";
import {
  readArticleBuckets,
  readArticleSitemap,
} from "@repo/backend/content/article/sitemap";
import { Effect, Layer } from "effect";

const delivery = FunctionImpl.make(
  spec,
  "delivery",
  Effect.fn("contentRelease.article.delivery")(function* ({
    appLocale,
    publicPath,
  }) {
    return yield* readArticleDelivery(appLocale, publicPath).pipe(
      Effect.provide(articleLayer)
    );
  })
);
const route = FunctionImpl.make(
  spec,
  "route",
  Effect.fn("contentRelease.article.route")(function* ({
    appLocale,
    expectedActiveReleaseId,
    publicPath,
  }) {
    return yield* readArticleModel(
      appLocale,
      publicPath,
      expectedActiveReleaseId
    ).pipe(Effect.provide(articleLayer));
  })
);
const publications = FunctionImpl.make(
  spec,
  "publications",
  Effect.fn("contentRelease.article.publications")(function* (args) {
    return yield* readArticlePage(
      args.category,
      args.appLocale,
      args.expectedManifestHash,
      args.expectedReleaseId,
      args.paginationOpts
    ).pipe(Effect.provide(articleLayer));
  })
);
const categories = FunctionImpl.make(
  spec,
  "categories",
  Effect.fn("contentRelease.article.categories")(function* (args) {
    return yield* readCategoryPage(
      args.appLocale,
      args.expectedManifestHash,
      args.expectedReleaseId,
      args.paginationOpts
    ).pipe(Effect.provide(articleLayer));
  })
);
const bucket = FunctionImpl.make(
  spec,
  "bucket",
  Effect.fn("contentRelease.article.bucket")(function* (args) {
    return yield* readArticleBucket(args.appLocale, args.bucket).pipe(
      Effect.provide(articleLayer)
    );
  })
);
const latest = FunctionImpl.make(
  spec,
  "latest",
  Effect.fn("contentRelease.article.latest")(function* (args) {
    return yield* readLatestArticles(args.appLocale, args.limit).pipe(
      Effect.provide(articleLayer)
    );
  })
);
const listing = FunctionImpl.make(
  spec,
  "listing",
  Effect.fn("contentRelease.article.listing")(function* (args) {
    return yield* readCategoryArticles(
      args.appLocale,
      args.category,
      args.limit
    ).pipe(Effect.provide(articleLayer));
  })
);
const sitemapBuckets = FunctionImpl.make(
  spec,
  "sitemapBuckets",
  Effect.fn("contentRelease.article.sitemapBuckets")(function* ({ appLocale }) {
    return yield* readArticleBuckets(appLocale).pipe(
      Effect.provide(articleLayer)
    );
  })
);
const sitemapPage = FunctionImpl.make(
  spec,
  "sitemapPage",
  Effect.fn("contentRelease.article.sitemapPage")(function* ({
    appLocale,
    bucket,
  }) {
    return yield* readArticleSitemap(appLocale, bucket).pipe(
      Effect.provide(articleLayer)
    );
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(delivery),
  Layer.provide(route),
  Layer.provide(publications),
  Layer.provide(categories),
  Layer.provide(bucket),
  Layer.provide(latest),
  Layer.provide(listing),
  Layer.provide(sitemapBuckets),
  Layer.provide(sitemapPage),
  GroupImpl.finalize
);
