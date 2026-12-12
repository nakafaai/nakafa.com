import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import ninaTurnsTable from "@repo/backend/confect/_generated/tables/ninaTurns";
import { readQuestionFocus } from "@repo/backend/confect/nina/focus";
import spec from "@repo/backend/confect/nina/focus.spec";
import { Effect, Layer } from "effect";

const read = FunctionImpl.make(
  spec,
  "read",
  Effect.fn("nina.focus.readTurn")(function* ({ turnId }) {
    const turn = yield* (yield* DatabaseReader)
      .table(ninaTurnsTable)
      .get(turnId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (!turn?.page?.nina.focus) {
      return null;
    }
    // Admission verified this focus; a failed signed read is an integrity defect.
    return yield* readQuestionFocus(
      turn.page.nina.focus,
      turn.userId,
      turn.page.locale
    ).pipe(Effect.orDie);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(read),
  GroupImpl.finalize
);
