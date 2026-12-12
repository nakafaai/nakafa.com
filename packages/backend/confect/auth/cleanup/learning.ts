import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import creditTransactionsTable from "@repo/backend/confect/_generated/tables/creditTransactions";
import learningPreferencesTable from "@repo/backend/confect/_generated/tables/learningPreferences";
import learningViewsTable from "@repo/backend/confect/_generated/tables/learningViews";
import onboardingProfilesTable from "@repo/backend/confect/_generated/tables/onboardingProfiles";
import tenantDraftsTable from "@repo/backend/confect/_generated/tables/tenantDrafts";
import userLearningRecentsTable from "@repo/backend/confect/_generated/tables/userLearningRecents";
import { toUserCleanupError } from "@repo/backend/confect/auth/cleanup/spec";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import { Effect, flow } from "effect";

const SMALL_BATCH_SIZE = 25;
const HISTORY_BATCH_SIZE = 50;

/** Deletes one bounded batch of account preferences, unfinished school answers and credit history. */
const cleanupAccountHistory = Effect.fn("auth.cleanup.cleanupAccountHistory")(
  function* (userId: Id<"users">) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const onboardingProfiles = yield* database
      .table(onboardingProfilesTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .take(SMALL_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const profile of onboardingProfiles) {
      yield* writer.table(onboardingProfilesTable).delete(profile._id);
    }
    if (onboardingProfiles.length > 0) {
      return true;
    }
    // An unfinished school questionnaire is the account's own, like its onboarding.
    const schoolDrafts = yield* database
      .table(tenantDraftsTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .take(SMALL_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const draft of schoolDrafts) {
      yield* writer.table(tenantDraftsTable).delete(draft._id);
    }
    if (schoolDrafts.length > 0) {
      return true;
    }
    const preferences = yield* database
      .table(learningPreferencesTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .take(SMALL_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const preference of preferences) {
      yield* writer.table(learningPreferencesTable).delete(preference._id);
    }
    if (preferences.length > 0) {
      return true;
    }
    const transactions = yield* database
      .table(creditTransactionsTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .take(HISTORY_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const transaction of transactions) {
      yield* writer.table(creditTransactionsTable).delete(transaction._id);
    }
    return transactions.length > 0;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/** Deletes one bounded batch of learning views and recent-item rows. */
const cleanupLearningHistory = Effect.fn("auth.cleanup.cleanupLearningHistory")(
  function* (userId: Id<"users">) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const views = yield* database
      .table(learningViewsTable)
      .index("by_userId_and_content_id_and_contextKey", (query) =>
        query.eq("userId", userId)
      )
      .take(HISTORY_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const view of views) {
      yield* writer.table(learningViewsTable).delete(view._id);
    }
    if (views.length > 0) {
      return true;
    }
    const recents = yield* database
      .table(userLearningRecentsTable)
      .index("by_userId_and_content_id", (query) => query.eq("userId", userId))
      .take(HISTORY_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const recent of recents) {
      yield* writer.table(userLearningRecentsTable).delete(recent._id);
    }
    return recents.length > 0;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/** Deletes one bounded batch of personal learning and credit data. */
export const cleanupUserLearningData = Effect.fn(
  "auth.cleanup.cleanupUserLearningData"
)(function* (userId: Id<"users">) {
  if (yield* cleanupAccountHistory(userId)) {
    return true;
  }
  return yield* cleanupLearningHistory(userId);
});
