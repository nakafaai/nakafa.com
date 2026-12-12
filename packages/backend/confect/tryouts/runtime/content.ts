import type { Docs } from "@repo/backend/confect/_generated/docs";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import type { TryoutStatus } from "@repo/backend/confect/tryouts/status";
import { Effect } from "effect";

/**
 * Leading questions of a finished section whose answers a free learner may
 * read, so the review offer shows real explanations before the upgrade.
 */
const TRYOUT_REVIEW_PREVIEW_QUESTIONS = 2;

/**
 * Whether a frozen question position belongs to its section's free preview.
 * Frozen placements number a section's questions 1 through its question
 * count, so the preview stays bound to those positions and a missing row can
 * only shrink it.
 */
export function isTryoutReviewPreviewQuestion(questionOrder: number) {
  return questionOrder <= TRYOUT_REVIEW_PREVIEW_QUESTIONS;
}

/** Derives question access and review state from one coherent lifecycle. */
function getTryoutSectionLifecycle(
  attemptStatus: TryoutStatus,
  sectionStatus: TryoutStatus
) {
  const isActive =
    attemptStatus === "in-progress" && sectionStatus === "in-progress";
  const isReview =
    attemptStatus !== "in-progress" && sectionStatus !== "in-progress";
  return {
    isReview,
    questions: isActive || isReview,
  };
}

/**
 * Resolves lifecycle access and the current billing-owned Pro plan together.
 * `grades` shows every reviewer whether each answer of a finished section is
 * right, Pro or not, as a score is free; `answers` opens every key and
 * explanation of it to Pro learners; `preview` opens only its leading
 * questions' keys and explanations to everyone else.
 */
export const readTryoutSectionContentAccess = Effect.fn(
  "tryouts.content.readAccess"
)(function* (attempt: Docs["tryoutAttempts"], sectionStatus: TryoutStatus) {
  const lifecycle = getTryoutSectionLifecycle(attempt.status, sectionStatus);
  if (!lifecycle.isReview) {
    return {
      answers: false,
      grades: false,
      preview: false,
      questions: lifecycle.questions,
    };
  }
  const user = yield* (yield* DatabaseReader)
    .table(usersTable)
    .get(attempt.userId)
    .pipe(
      // Every caller read the attempt through its owner, and owner cleanup deletes the attempt.
      Effect.orDie
    );
  const pro = user.plan === "pro";
  return {
    answers: pro,
    grades: true,
    preview: !pro,
    questions: true,
  };
});
