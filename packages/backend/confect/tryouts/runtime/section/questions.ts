import type { AppLocaleCode } from "@nakafa/aksara-contracts/locale";
import type { Docs } from "@repo/backend/confect/_generated/docs";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import assessmentFlagsTable from "@repo/backend/confect/_generated/tables/assessmentFlags";
import { requireTryoutResponseSection } from "@repo/backend/confect/tryouts/response/integrity";
import { readVersion } from "@repo/backend/confect/tryouts/response/version";
import { readSectionBodies } from "@repo/backend/confect/tryouts/runtime/bodies";
import { readTryoutSectionContentAccess } from "@repo/backend/confect/tryouts/runtime/content";
import { loadSectionPlacements } from "@repo/backend/confect/tryouts/runtime/placement";
import type { TryoutResponseIndex } from "@repo/backend/confect/tryouts/runtime/response";
import { loadSectionResponseIndex } from "@repo/backend/confect/tryouts/runtime/response";
import type { TryoutSection } from "@repo/backend/confect/tryouts/runtime/schema";
import { getSectionScoreResult } from "@repo/backend/confect/tryouts/score/result";
import { Array as Arr, Effect, HashSet, MutableHashMap, Option } from "effect";

type TryoutPlacement = Docs["tryoutAttemptPlacements"];
type TryoutResponse = Docs["tryoutResponses"];

/**
 * Projects the public state shared by attempt and runtime responses: the section's clock, counters, and
 * score, the languages its frozen paper section is written in, and the one it shows.
 */
export const readCurrentSection = Effect.fn(
  "tryouts.runtime.readCurrentSection"
)(function* (
  section: Docs["tryoutSectionAttempts"],
  frozen: Pick<TryoutSection, "languages">
) {
  return {
    answeredCount: section.answeredCount,
    completedAt: section.completedAt,
    endReason: section.endReason,
    expiresAt: section.expiresAt,
    languages: frozen.languages,
    questionLanguage: section.questionLanguage,
    score: yield* getSectionScoreResult(section),
    sectionKey: section.sectionKey,
    startedAt: section.startedAt,
    status: section.status,
    totalQuestions: section.totalQuestions,
  };
});

/** Loads one bounded section graph for the exact-attempt runtime contract. */
const loadSectionRows = Effect.fn("tryouts.runtime.loadSectionRows")(function* (
  attempt: Docs["tryoutAttempts"],
  section: Docs["tryoutSectionAttempts"]
) {
  const access = yield* readTryoutSectionContentAccess(attempt, section.status);
  if (!access.questions) {
    return null;
  }
  const frozen = yield* requireTryoutResponseSection(attempt, section);
  const placements = yield* loadSectionPlacements(attempt, frozen);
  const loaded = yield* loadSectionResponseIndex(attempt, section, placements);
  const currentSection = yield* readCurrentSection(section, frozen);
  return {
    access,
    currentSection,
    ...loaded,
  };
});

/**
 * The placements that the learner flagged for review in the attempt, read by the attempt's prefix of the
 * shared flags index (ADR 0031). An attempt holds at most one flag per question, so its question count
 * bounds the read.
 */
const loadFlaggedPlacements = Effect.fn(
  "tryouts.runtime.loadFlaggedPlacements"
)(function* (attempt: Docs["tryoutAttempts"]) {
  const flags = yield* (yield* DatabaseReader)
    .table(assessmentFlagsTable)
    .index("by_attempt_and_question", (query) =>
      query.eq("attempt", attempt._id)
    )
    .take(attempt.totalQuestions)
    .pipe(Effect.orDie);
  return HashSet.fromIterable(Arr.map(flags, (flag) => flag.question));
});

/** Loads a section's compact runtime with the access and the placements its bodies read through. */
const loadSectionGraph = Effect.fn("tryouts.runtime.loadSectionGraph")(
  function* (
    attempt: Docs["tryoutAttempts"],
    section: Docs["tryoutSectionAttempts"]
  ) {
    const loaded = yield* loadSectionRows(attempt, section);
    if (!loaded) {
      return null;
    }
    return {
      access: loaded.access,
      placements: loaded.placements,
      runtime: {
        attemptId: attempt._id,
        expiresAt: section.expiresAt,
        questions: projectRuntimeQuestions(
          loaded.placements,
          loaded.responses,
          yield* loadFlaggedPlacements(attempt),
          loaded.access
        ),
        section: loaded.currentSection,
      },
    };
  }
);

/** Loads a section's compact runtime, which a live query repeats on every write. */
export const loadSectionRuntime = Effect.fn(
  "tryouts.runtime.loadSectionRuntime"
)(function* (
  attempt: Docs["tryoutAttempts"],
  section: Docs["tryoutSectionAttempts"]
) {
  const graph = yield* loadSectionGraph(attempt, section);
  return graph?.runtime ?? null;
});

/** Loads a section's compact runtime and the bodies of its questions, which a page reads once. */
export const loadSectionState = Effect.fn("tryouts.runtime.loadSectionState")(
  function* (
    attempt: Docs["tryoutAttempts"],
    section: Docs["tryoutSectionAttempts"],
    appLocale: AppLocaleCode
  ) {
    const graph = yield* loadSectionGraph(attempt, section);
    if (!graph) {
      return { content: [], runtime: null };
    }
    return {
      content: yield* readSectionBodies({
        access: graph.access,
        appLocale,
        attemptSnapshotId: attempt.assessmentSnapshotId,
        placements: graph.placements,
      }),
      runtime: graph.runtime,
    };
  }
);

/** Projects mutable response state without repeating immutable page fields. */
function projectRuntimeQuestions(
  placements: readonly TryoutPlacement[],
  responses: TryoutResponseIndex["responses"],
  flagged: HashSet.HashSet<string>,
  access: { readonly grades: boolean }
) {
  const responsesByPlacement = MutableHashMap.fromIterable(
    Arr.map(responses, (response) => [response.placementId, response])
  );
  return Arr.map(placements, (placement) =>
    projectRuntimeQuestion(
      placement,
      responsesByPlacement.pipe(
        MutableHashMap.get(placement._id),
        Option.getOrNull
      ),
      HashSet.has(flagged, placement._id),
      access
    )
  );
}

/**
 * Projects one validated frozen placement and the learner's answer to it, graded once the section is
 * reviewed, for every reviewer: a running section never says whether an answer is right.
 */
function projectRuntimeQuestion(
  placement: TryoutPlacement,
  response: TryoutResponse | null,
  flagged: boolean,
  access: { readonly grades: boolean }
) {
  const runtimeResponse = response
    ? {
        answeredAt: response.answeredAt,
        ...(access.grades ? { grade: response.grade } : {}),
        response: response.response,
        updatedAt: response.updatedAt,
      }
    : null;
  const version = readVersion(placement, Option.fromNullOr(response));
  return {
    flagged,
    placementId: placement._id,
    questionOrder: placement.questionOrder,
    response: runtimeResponse,
    ...(Option.isSome(version) ? { version: version.value } : {}),
  };
}
