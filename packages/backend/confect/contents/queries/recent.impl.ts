import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { listRecentLearning } from "@repo/backend/confect/contents/queries/recent";
import spec from "@repo/backend/confect/contents/queries/recent.spec";
import sessionMiddleware from "@repo/backend/confect/middleware/session.impl";
import { Effect, Layer } from "effect";

const getRecentlyViewed = FunctionImpl.make(
  spec,
  "getRecentlyViewed",
  Effect.fn("contents.queries.recent.getRecentlyViewed")(function* (args) {
    return yield* listRecentLearning(args);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(getRecentlyViewed),
  Layer.provide(sessionMiddleware),
  GroupImpl.finalize
);
