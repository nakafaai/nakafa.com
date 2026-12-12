import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/exams/joins.spec";
import { joinRoom } from "@repo/backend/confect/exams/sittings/join";
import session from "@repo/backend/confect/middleware/session.impl";
import { Effect, Layer } from "effect";

const join = FunctionImpl.make(
  spec,
  "join",
  Effect.fn("exams.joins.join")(function* (args) {
    return yield* joinRoom(args);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(join),
  Layer.provide(session),
  GroupImpl.finalize
);
