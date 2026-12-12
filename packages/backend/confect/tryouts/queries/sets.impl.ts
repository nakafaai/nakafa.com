import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import sessionMiddleware from "@repo/backend/confect/middleware/session.impl";
import spec from "@repo/backend/confect/tryouts/queries/sets.spec";
import { listPublishedSets } from "@repo/backend/confect/tryouts/sets/published";
import { Effect, Layer } from "effect";

const list = FunctionImpl.make(
  spec,
  "list",
  Effect.fn("tryouts.queries.sets.list")(function* (args) {
    return yield* listPublishedSets(args);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(list),
  Layer.provide(sessionMiddleware),
  GroupImpl.finalize
);
