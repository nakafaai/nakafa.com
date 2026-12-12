import type { Docs } from "@repo/backend/confect/_generated/docs";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tryoutAttemptsTable from "@repo/backend/confect/_generated/tables/tryoutAttempts";
import tryoutScoresTable from "@repo/backend/confect/_generated/tables/tryoutScores";
import tryoutSectionAttemptsTable from "@repo/backend/confect/_generated/tables/tryoutSectionAttempts";
import type { NinaLearnerProfile } from "@repo/backend/confect/nina/memory.spec";
import { readOnboardingProfileByUserId } from "@repo/backend/confect/onboarding/impl";
import { Array as Arr, Effect, Option } from "effect";

/** Reads the latest finished try-out with the correct answers per section. */
const readLatestTryout = Effect.fn("nina.memory.profile.tryout")(function* (
  userId: Docs["users"]["_id"]
) {
  const reader = yield* DatabaseReader;
  const score = yield* reader
    .table(tryoutScoresTable)
    .index(
      "by_userId_and_finalizedAt",
      (index) => index.eq("userId", userId),
      "desc"
    )
    .first()
    .pipe(Effect.map(Option.getOrNull), Effect.orDie);
  if (!score) {
    return;
  }
  const attempt = yield* reader
    .table(tryoutAttemptsTable)
    .get(score.tryoutAttemptId)
    .pipe(
      Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
      Effect.orDie
    );
  if (!attempt) {
    return;
  }
  const sections = yield* reader
    .table(tryoutSectionAttemptsTable)
    .index("by_tryoutAttemptId_and_sectionOrder", (index) =>
      index.eq("tryoutAttemptId", attempt._id)
    )
    .take(attempt.sections.length)
    .pipe(Effect.orDie);
  return {
    correct: score.totalCorrect,
    exam: attempt.examKey,
    finishedAt: score.finalizedAt,
    score: score.publishedScore,
    sections: Arr.map(sections, (section) => ({
      correct: section.correctAnswers,
      key: section.sectionKey,
      total: section.totalQuestions,
    })),
    set: attempt.setKey,
    status: score.scoreStatus,
    total: score.totalQuestions,
  };
});

/**
 * Derives the account facts Nina may use to personalize a turn. The caller
 * passes the learner's preference row, which it reads for the memory state too,
 * so the row is read once.
 */
export const readLearnerProfile = Effect.fn("nina.memory.profile")(function* (
  userId: Docs["users"]["_id"],
  preference: Docs["learningPreferences"] | null
) {
  const onboarding = yield* readOnboardingProfileByUserId(userId).pipe(
    Effect.orDie
  );
  const tryout = yield* readLatestTryout(userId);
  return {
    ...(onboarding?.focus ? { focus: onboarding.focus } : {}),
    ...(onboarding?.region ? { region: onboarding.region } : {}),
    ...(tryout ? { tryout } : {}),
    ...(preference?.preferredTryoutCountryKey
      ? { tryoutCountry: preference.preferredTryoutCountryKey }
      : {}),
  } satisfies typeof NinaLearnerProfile.Type;
});
