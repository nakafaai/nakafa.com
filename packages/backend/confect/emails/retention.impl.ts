import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { scheduleRetainedEmailCleanup } from "@repo/backend/confect/emails/retention";
import spec from "@repo/backend/confect/emails/retention.spec";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import { Effect, Layer } from "effect";

const cleanupRetainedEmailData = FunctionImpl.make(
  spec,
  "cleanupRetainedEmailData",
  Effect.fn("emails.retention.cleanupRetainedEmailData")(function* () {
    return yield* scheduleRetainedEmailCleanup();
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(cleanupRetainedEmailData),
  Layer.provide(atomic),
  GroupImpl.finalize
);
