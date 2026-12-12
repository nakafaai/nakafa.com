import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { purgeInbox } from "@repo/backend/confect/notifications/purge";
import spec from "@repo/backend/confect/notifications/purge.spec";
import { Effect, Layer } from "effect";

const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("notifications.purge.run")(function* ({ personId }) {
    yield* purgeInbox(personId);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  GroupImpl.finalize
);
