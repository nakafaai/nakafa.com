import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { requireAuth } from "@repo/backend/confect/auth/session";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import sessionMiddleware from "@repo/backend/confect/middleware/session.impl";
import { tryoutGate } from "@repo/backend/confect/tryouts/gate";
import spec, {
  SECTION_COMPLETED_RESULT,
} from "@repo/backend/confect/tryouts/mutations/sections.spec";
import { Effect, Layer } from "effect";

/** Opens one section of the caller's attempt through the live-attempt gate. */
const start = FunctionImpl.make(
  spec,
  "start",
  Effect.fn("tryouts.mutations.sections.start")(function* (args) {
    const { appUser } = yield* requireAuth();
    return yield* tryoutGate.startSection(appUser._id, args);
  })
);

const completed = Object.freeze({ kind: SECTION_COMPLETED_RESULT });

/** Ends and scores the caller's running section through the live-attempt gate. */
const complete = FunctionImpl.make(
  spec,
  "complete",
  Effect.fn("tryouts.mutations.sections.complete")(function* (args) {
    const { appUser } = yield* requireAuth();
    yield* tryoutGate.finish(appUser._id, args);
    return completed;
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(start),
  Layer.provide(complete),
  Layer.provide(atomic),
  Layer.provide(sessionMiddleware),
  GroupImpl.finalize
);
