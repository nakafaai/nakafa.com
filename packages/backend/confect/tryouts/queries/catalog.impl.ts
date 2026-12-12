import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/tryouts/queries/catalog.spec";
import {
  readTryoutLocalizedPath,
  readTryoutMetadata,
} from "@repo/backend/content/tryout/metadata";
import {
  readTryoutCountryPage,
  readTryoutExamPage,
  readTryoutGroupPage,
  readTryoutHubPage,
  readTryoutSectionPage,
  readTryoutSetPage,
  readTryoutTrackPage,
} from "@repo/backend/content/tryout/page";
import { Effect, Layer } from "effect";

const getMetadata = FunctionImpl.make(
  spec,
  "getMetadata",
  Effect.fn("tryouts.queries.catalog.getMetadata")(function* (args) {
    return yield* readTryoutMetadata(args);
  })
);
const getLocalizedPath = FunctionImpl.make(
  spec,
  "getLocalizedPath",
  Effect.fn("tryouts.queries.catalog.getLocalizedPath")(function* (args) {
    return yield* readTryoutLocalizedPath(args);
  })
);
const getHubPage = FunctionImpl.make(
  spec,
  "getHubPage",
  Effect.fn("tryouts.queries.catalog.getHubPage")(function* (args) {
    return yield* readTryoutHubPage(args);
  })
);
const getCountryPage = FunctionImpl.make(
  spec,
  "getCountryPage",
  Effect.fn("tryouts.queries.catalog.getCountryPage")(function* (args) {
    return yield* readTryoutCountryPage(args);
  })
);
const getExamPage = FunctionImpl.make(
  spec,
  "getExamPage",
  Effect.fn("tryouts.queries.catalog.getExamPage")(function* (args) {
    return yield* readTryoutExamPage(args);
  })
);
const getGroupPage = FunctionImpl.make(
  spec,
  "getGroupPage",
  Effect.fn("tryouts.queries.catalog.getGroupPage")(function* (args) {
    return yield* readTryoutGroupPage(args);
  })
);
const getTrackPage = FunctionImpl.make(
  spec,
  "getTrackPage",
  Effect.fn("tryouts.queries.catalog.getTrackPage")(function* (args) {
    return yield* readTryoutTrackPage(args);
  })
);
const getSetPage = FunctionImpl.make(
  spec,
  "getSetPage",
  Effect.fn("tryouts.queries.catalog.getSetPage")(function* (args) {
    return yield* readTryoutSetPage(args);
  })
);
const getSectionPage = FunctionImpl.make(
  spec,
  "getSectionPage",
  Effect.fn("tryouts.queries.catalog.getSectionPage")(function* (args) {
    return yield* readTryoutSectionPage(args);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(getMetadata),
  Layer.provide(getLocalizedPath),
  Layer.provide(getHubPage),
  Layer.provide(getCountryPage),
  Layer.provide(getExamPage),
  Layer.provide(getGroupPage),
  Layer.provide(getTrackPage),
  Layer.provide(getSetPage),
  Layer.provide(getSectionPage),
  GroupImpl.finalize
);
