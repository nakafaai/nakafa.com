import { Table } from "@confect/core";
import { Schema } from "effect";

/** The kinds of attempt that share the flags table: a school sitting and a consumer try-out. */
const FlagKind = Schema.Literals(["sitting", "tryout"]);

/**
 * One question flagged for review in one attempt, shared by school sittings and try-outs
 * (ADR 0031). `attempt` is the ID of an `examAttempts` row for a sitting and of a
 * `tryoutAttempts` row for a try-out. `question` is the ID of the question for a sitting
 * and of the placement for a try-out. A row exists only while its question is flagged.
 */
const assessmentFlagValidator = Schema.Struct({
  attempt: Schema.String,
  kind: FlagKind,
  question: Schema.String,
});

/**
 * The questions flagged for review, shared by school sittings and try-outs (ADR 0031). A
 * row is written through the gate when a learner flags a question and deleted when the
 * learner unflags it, so a reload shows the same flags. The attempt's flags are read by
 * its prefix of the index.
 */
export default Table.make(() => assessmentFlagValidator).index(
  "by_attempt_and_question",
  ["attempt", "question"]
);
