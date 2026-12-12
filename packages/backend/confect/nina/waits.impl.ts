import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import ninaTurnsTable from "@repo/backend/confect/_generated/tables/ninaTurns";
import { summarizeWaits } from "@repo/backend/confect/nina/waits";
import spec from "@repo/backend/confect/nina/waits.spec";
import { Effect, Layer } from "effect";

/**
 * Reads the newest turns in one indexed read of the built-in creation order, no
 * more than `count`, and summarizes the waits they stored.
 */
const summary = FunctionImpl.make(
  spec,
  "summary",
  Effect.fn("nina.waits.summary")(function* ({ count }) {
    const turns = yield* (yield* DatabaseReader)
      .table(ninaTurnsTable)
      .index("by_creation_time", "desc")
      .take(count)
      .pipe(Effect.orDie);
    return summarizeWaits(turns);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(summary),
  GroupImpl.finalize
);
