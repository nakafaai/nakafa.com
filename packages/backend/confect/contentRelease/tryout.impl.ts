import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { readTryoutTaxonomy } from "@repo/backend/confect/contentRelease/tryout/taxonomy";
import spec from "@repo/backend/confect/contentRelease/tryout.spec";
import {
  readTryoutSitemapCount,
  readTryoutSitemapPage,
} from "@repo/backend/content/tryout/sitemap";
import { Effect, Layer } from "effect";

const sitemapCount = FunctionImpl.make(
  spec,
  "sitemapCount",
  Effect.fn("contentRelease.tryout.sitemapCount")(function* ({ appLocale }) {
    return yield* readTryoutSitemapCount(appLocale);
  })
);
const sitemapPage = FunctionImpl.make(
  spec,
  "sitemapPage",
  Effect.fn("contentRelease.tryout.sitemapPage")(function* ({
    appLocale,
    page,
  }) {
    return yield* readTryoutSitemapPage(appLocale, page);
  })
);
const taxonomy = FunctionImpl.make(
  spec,
  "taxonomy",
  Effect.fn("contentRelease.tryout.taxonomy")(function* ({ appLocale }) {
    return yield* readTryoutTaxonomy(appLocale);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(sitemapCount),
  Layer.provide(sitemapPage),
  Layer.provide(taxonomy),
  GroupImpl.finalize
);
