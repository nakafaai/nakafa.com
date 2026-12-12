import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { resolveHits } from "@repo/backend/confect/contents/sections/hits";
import spec from "@repo/backend/confect/contents/sections/hits.spec";
import { Effect, Layer } from "effect";

const resolve = FunctionImpl.make(
  spec,
  "resolve",
  Effect.fn("contents.sections.hits.resolve")(function* (args) {
    return yield* resolveHits(args);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(resolve),
  GroupImpl.finalize
);
