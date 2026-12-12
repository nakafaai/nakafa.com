import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import assessmentFlagsTable from "@repo/backend/confect/_generated/tables/assessmentFlags";
import { Effect, Option } from "effect";

type FlagKind = (typeof assessmentFlagsTable.Fields.Type)["kind"];

/**
 * Flags or unflags one question of one attempt. It writes the row only when the flag
 * changes, so a repeated flag or unflag changes nothing. Callers pass it through the gate.
 */
export const setAssessmentFlag = Effect.fn("assessment.flags.set")(
  function* (input: {
    readonly attempt: string;
    readonly flagged: boolean;
    readonly kind: FlagKind;
    readonly question: string;
  }) {
    const existing = yield* (yield* DatabaseReader)
      .table(assessmentFlagsTable)
      .index("by_attempt_and_question", (query) =>
        query.eq("attempt", input.attempt).eq("question", input.question)
      )
      .first()
      .pipe(Effect.orDie);
    const writer = yield* DatabaseWriter;
    if (input.flagged && Option.isNone(existing)) {
      yield* writer
        .table(assessmentFlagsTable)
        .insert({
          attempt: input.attempt,
          kind: input.kind,
          question: input.question,
        })
        .pipe(Effect.orDie);
    }
    if (!input.flagged && Option.isSome(existing)) {
      yield* writer
        .table(assessmentFlagsTable)
        .delete(existing.value._id)
        .pipe(Effect.orDie);
    }
  }
);
