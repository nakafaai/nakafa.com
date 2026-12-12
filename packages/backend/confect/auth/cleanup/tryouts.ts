import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import tryoutAttemptPlacementsTable from "@repo/backend/confect/_generated/tables/tryoutAttemptPlacements";
import tryoutAttemptsTable from "@repo/backend/confect/_generated/tables/tryoutAttempts";
import tryoutResponsesTable from "@repo/backend/confect/_generated/tables/tryoutResponses";
import tryoutScoresTable from "@repo/backend/confect/_generated/tables/tryoutScores";
import tryoutSectionAttemptsTable from "@repo/backend/confect/_generated/tables/tryoutSectionAttempts";
import tryoutSetProgressTable from "@repo/backend/confect/_generated/tables/tryoutSetProgress";
import { toUserCleanupError } from "@repo/backend/confect/auth/cleanup/spec";
import { deleteSetBests } from "@repo/backend/confect/tryouts/rank/write";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import { Effect, flow, Option } from "effect";

const ATTEMPT_CHILD_BATCH_SIZE = 50;
const PROGRESS_BATCH_SIZE = 25;

/** Deletes one bounded phase from a try-out attempt runtime. */
const cleanupAttemptRuntime = Effect.fn("auth.cleanup.cleanupAttemptRuntime")(
  function* (attempt: Docs["tryoutAttempts"]) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const section = yield* database
      .table(tryoutSectionAttemptsTable)
      .index("by_tryoutAttemptId_and_sectionOrder", (query) =>
        query.eq("tryoutAttemptId", attempt._id)
      )
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie);
    if (section) {
      const responses = yield* database
        .table(tryoutResponsesTable)
        .index("by_tryoutSectionAttemptId_and_answeredAt", (query) =>
          query.eq("tryoutSectionAttemptId", section._id)
        )
        .take(ATTEMPT_CHILD_BATCH_SIZE)
        .pipe(Effect.orDie);
      for (const response of responses) {
        yield* writer.table(tryoutResponsesTable).delete(response._id);
      }
      if (responses.length > 0) {
        return true;
      }
      yield* writer.table(tryoutSectionAttemptsTable).delete(section._id);
      return true;
    }
    const placements = yield* database
      .table(tryoutAttemptPlacementsTable)
      .index("by_tryoutAttemptId_and_questionOrder", (query) =>
        query.eq("tryoutAttemptId", attempt._id)
      )
      .take(ATTEMPT_CHILD_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const placement of placements) {
      yield* writer.table(tryoutAttemptPlacementsTable).delete(placement._id);
    }
    if (placements.length > 0) {
      return true;
    }
    const score = yield* database
      .table(tryoutScoresTable)
      .index("by_tryoutAttemptId", (query) =>
        query.eq("tryoutAttemptId", attempt._id)
      )
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie);
    if (score) {
      yield* writer.table(tryoutScoresTable).delete(score._id);
      return true;
    }
    yield* writer.table(tryoutAttemptsTable).delete(attempt._id);
    return true;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/** Deletes one bounded batch of try-out runtime rows for a user. */
export const cleanupUserTryouts = Effect.fn("auth.cleanup.cleanupUserTryouts")(
  function* (userId: Id<"users">) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const progress = yield* database
      .table(tryoutSetProgressTable)
      .index("by_userId_and_set", (query) => query.eq("userId", userId))
      .take(PROGRESS_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const row of progress) {
      yield* writer.table(tryoutSetProgressTable).delete(row._id);
    }
    if (progress.length > 0) {
      return true;
    }
    if (yield* deleteSetBests(userId, PROGRESS_BATCH_SIZE).pipe(Effect.orDie)) {
      return true;
    }
    const attempt = yield* database
      .table(tryoutAttemptsTable)
      .index("by_userId_and_startedAt", (query) => query.eq("userId", userId))
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie);
    if (attempt) {
      return yield* cleanupAttemptRuntime(attempt);
    }
    return false;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);
