import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { erasePostHogPerson } from "@repo/backend/confect/analytics/erasure/action";
import spec from "@repo/backend/confect/analytics/erasure/action.spec";
import { Effect, Layer } from "effect";

const eraseUserAnalytics = FunctionImpl.make(
  spec,
  "eraseUserAnalytics",
  Effect.fn("analytics.erasure.action.eraseUserAnalytics")(function* (args) {
    yield* erasePostHogPerson(args.userId);
    return null;
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(eraseUserAnalytics),
  GroupImpl.finalize
);
