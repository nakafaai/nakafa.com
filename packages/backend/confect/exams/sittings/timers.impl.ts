import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  closeDue,
  closeOneAttempt,
  openSitting,
  submitAttempt,
} from "@repo/backend/confect/exams/sittings/closing";
import { sweepLate } from "@repo/backend/confect/exams/sittings/sweep";
import timers from "@repo/backend/confect/exams/sittings/timers.spec";
import { Effect, Layer } from "effect";

const openFunction = FunctionImpl.make(
  timers,
  "open",
  Effect.fn("exams.sittings.timers.open.function")(function* (args) {
    return yield* openSitting(args.sittingId);
  })
);

const closeDueFunction = FunctionImpl.make(
  timers,
  "closeDue",
  Effect.fn("exams.sittings.timers.closeDue.function")(function* (args) {
    return yield* closeDue(args);
  })
);

const closeAttemptFunction = FunctionImpl.make(
  timers,
  "closeAttempt",
  Effect.fn("exams.sittings.timers.closeAttempt.function")(function* (args) {
    return yield* closeOneAttempt(args);
  })
);

const submitFunction = FunctionImpl.make(
  timers,
  "submit",
  Effect.fn("exams.sittings.timers.submit.function")(function* (args) {
    return yield* submitAttempt(args);
  })
);

const sweepFunction = FunctionImpl.make(
  timers,
  "sweep",
  Effect.fn("exams.sittings.timers.sweep.function")(function* () {
    return yield* sweepLate();
  })
);

/** Implements the scheduled steps of a sitting, which only the scheduler calls. */
export default GroupImpl.make(timers).pipe(
  Layer.provide(openFunction),
  Layer.provide(closeDueFunction),
  Layer.provide(closeAttemptFunction),
  Layer.provide(submitFunction),
  Layer.provide(sweepFunction),
  GroupImpl.finalize
);
