import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  markAccountRead,
  markPersonRead,
} from "@repo/backend/confect/notifications/read";
import spec from "@repo/backend/confect/notifications/read.spec";
import { Effect, Layer } from "effect";

const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("notifications.read.run")(function* ({ cursor, personId, readAt }) {
    yield* markPersonRead(personId, cursor, readAt);
    return null;
  })
);

const runAccount = FunctionImpl.make(
  spec,
  "runAccount",
  Effect.fn("notifications.read.runAccount")(function* ({
    cursor,
    readAt,
    userId,
  }) {
    yield* markAccountRead(userId, cursor, readAt);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  Layer.provide(runAccount),
  GroupImpl.finalize
);
