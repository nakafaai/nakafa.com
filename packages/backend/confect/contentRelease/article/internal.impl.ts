import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { readAgentArticleTaxonomy } from "@repo/backend/confect/contentRelease/article/agent";
import spec from "@repo/backend/confect/contentRelease/article/internal.spec";
import { Effect, Layer } from "effect";

const readAgentTaxonomy = FunctionImpl.make(
  spec,
  "readAgentTaxonomy",
  Effect.fn("contentRelease.article.internal.readAgentTaxonomy")(function* ({
    appLocale,
  }) {
    return yield* readAgentArticleTaxonomy(appLocale);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(readAgentTaxonomy),
  GroupImpl.finalize
);
