import type { Docs } from "@repo/backend/confect/_generated/docs";
import type { Id } from "@repo/backend/confect/_generated/id";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import practiceAnswersTable from "@repo/backend/confect/_generated/tables/practiceAnswers";
import practiceQuestionsTable from "@repo/backend/confect/_generated/tables/practiceQuestions";
import practiceSessionsTable from "@repo/backend/confect/_generated/tables/practiceSessions";
import type {
  PracticeSetTarget,
  PracticeTarget,
} from "@repo/backend/confect/practice/sessions.spec";
import { PracticeError } from "@repo/backend/confect/practice/sessions.spec";
import { loadActiveAssessment } from "@repo/backend/confect/tryouts/active";
import { chooseStartLanguage } from "@repo/backend/confect/tryouts/language";
import { freezeAttempt } from "@repo/backend/confect/tryouts/start/freeze";
import { loadTryoutStartSource } from "@repo/backend/confect/tryouts/start/source";
import { Array as Arr, Effect, Option, Struct } from "effect";

/** A session's refusal when it, or the question asked about, is not the caller's. */
const missing = () =>
  new PracticeError({
    code: "PRACTICE_MISSING",
    message: "This practice is not yours, or it does not exist.",
  });

/** The caller's practice of one section of a set, if they started one. */
export const findPracticeSession = Effect.fn("practice.session.find")(
  function* (userId: Id<"users">, target: PracticeTarget) {
    return yield* (yield* DatabaseReader)
      .table(practiceSessionsTable)
      .get(
        "by_userId_and_set_and_sectionKey",
        userId,
        target.countryKey,
        target.examKey,
        target.trackKey,
        target.setKey,
        target.sectionKey
      )
      .pipe(
        Effect.asSome,
        Effect.catchTag("GetByIndexFailure", () => Effect.succeedNone),
        Effect.orDie
      );
  }
);

/** The caller's session by its ID, refused as missing when it is someone else's or gone. */
export const requirePracticeSession = Effect.fn("practice.session.require")(
  function* (userId: Id<"users">, sessionId: Id<"practiceSessions">) {
    const session = yield* (yield* DatabaseReader)
      .table(practiceSessionsTable)
      .get(sessionId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (session?.userId !== userId) {
      return yield* missing();
    }
    return session;
  }
);

/** The frozen questions of a session, in their order. */
export const readPracticeQuestions = Effect.fn("practice.session.questions")(
  function* (session: Docs["practiceSessions"]) {
    return yield* (yield* DatabaseReader)
      .table(practiceQuestionsTable)
      .index("by_practiceSessionId_and_questionOrder", (query) =>
        query.eq("practiceSessionId", session._id)
      )
      .take(session.questionCount)
      .pipe(Effect.orDie);
  }
);

/** The checked answers of a session, at most one per question. */
export const readPracticeAnswers = Effect.fn("practice.session.answers")(
  function* (session: Docs["practiceSessions"]) {
    return yield* (yield* DatabaseReader)
      .table(practiceAnswersTable)
      .index("by_practiceSessionId_and_checkedAt", (query) =>
        query.eq("practiceSessionId", session._id)
      )
      .take(session.questionCount)
      .pipe(Effect.orDie);
  }
);

/** Maximum number of sections read for one set's practice summary. */
const PRACTICE_SET_SECTIONS_MAX = 32;

/** Compact progress of every section the caller practised in one set. */
export const readPracticeSetSummary = Effect.fn("practice.session.summary")(
  function* (userId: Id<"users">, target: PracticeSetTarget) {
    const sessions = yield* (yield* DatabaseReader)
      .table(practiceSessionsTable)
      .index("by_userId_and_set_and_sectionKey", (query) =>
        query
          .eq("userId", userId)
          .eq("countryKey", target.countryKey)
          .eq("examKey", target.examKey)
          .eq("trackKey", target.trackKey)
          .eq("setKey", target.setKey)
      )
      .take(PRACTICE_SET_SECTIONS_MAX)
      .pipe(Effect.orDie);
    return Arr.map(sessions, (session) => ({
      checkedCount: session.checkedCount,
      questionCount: session.questionCount,
      sectionKey: session.sectionKey,
    }));
  }
);

/**
 * Freezes one section of a set from the active release, reading only that section's items and keys
 * from the active snapshot: the snapshot and release it read, its paper, and the section's places in
 * order. A set without the section, or a paper the freeze refuses, cannot be practised.
 */
const freezeSection = Effect.fn("practice.session.freeze")(function* (
  target: PracticeTarget
) {
  const active = yield* loadActiveAssessment();
  const source = yield* loadTryoutStartSource(
    active,
    {
      countryKey: target.countryKey,
      examKey: target.examKey,
      locale: target.locale,
      setKey: target.setKey,
      trackKey: target.trackKey,
    },
    target.sectionKey
  );
  const frozen = yield* freezeAttempt({
    items: source.items,
    paper: source.paper.paper,
    profile: source.profile.profile,
    sectionKey: target.sectionKey,
    sections: source.sections,
  }).pipe(
    Effect.catchTag("TryoutFreezeError", (error) =>
      Effect.fail(
        new PracticeError({
          code: "PRACTICE_START_FAILED",
          message: error.message,
        })
      )
    )
  );
  const places = Arr.filter(
    frozen.placements,
    (place) => place.sectionKey === target.sectionKey
  );
  const section = Arr.findFirst(
    frozen.sections,
    ({ sectionKey }) => sectionKey === target.sectionKey
  );
  if (Arr.isReadonlyArrayEmpty(places) || Option.isNone(section)) {
    return yield* missing();
  }
  return {
    active,
    languages: section.value.languages,
    paper: source.paper,
    places,
  };
});

/** Writes a section's frozen places as the questions of one session. */
const writeQuestions = Effect.fn("practice.session.writeQuestions")(function* (
  sessionId: Id<"practiceSessions">,
  places: Effect.Success<ReturnType<typeof freezeSection>>["places"]
) {
  const writer = yield* DatabaseWriter;
  yield* Effect.forEach(
    places,
    (place) =>
      writer
        .table(practiceQuestionsTable)
        .insert({
          ...Struct.omit(place, ["sectionKey"]),
          practiceSessionId: sessionId,
        })
        .pipe(Effect.orDie),
    { concurrency: "unbounded", discard: true }
  );
});

/** Opens the caller's practice of one section: the session they hold, or one frozen now from the active release. */
export const openPracticeSession = Effect.fn("practice.session.open")(
  function* (userId: Id<"users">, target: PracticeTarget, now: number) {
    const existing = yield* findPracticeSession(userId, target);
    if (Option.isSome(existing)) {
      return existing.value._id;
    }
    const frozen = yield* freezeSection(target);
    const questionLanguage = yield* chooseStartLanguage({
      attempt: {
        countryKey: target.countryKey,
        examKey: target.examKey,
        userId,
      },
      chosen: undefined,
      languages: frozen.languages,
      now,
    }).pipe(
      // No language is chosen here, so none can be refused.
      Effect.catchTag("TryoutRuntimeError", Effect.die)
    );
    const sessionId = yield* (yield* DatabaseWriter)
      .table(practiceSessionsTable)
      .insert({
        appLocale: target.locale,
        assessmentSnapshotId: frozen.active.snapshotId,
        checkedCount: 0,
        countryKey: target.countryKey,
        examKey: target.examKey,
        lastActivityAt: now,
        paper: { hash: frozen.paper.hash, id: frozen.paper.paper.id },
        questionCount: frozen.places.length,
        questionLanguage,
        releaseId: frozen.active.releaseId,
        sectionKey: target.sectionKey,
        setKey: target.setKey,
        startedAt: now,
        trackKey: target.trackKey,
        userId,
      })
      .pipe(Effect.orDie);
    yield* writeQuestions(sessionId, frozen.places);
    return sessionId;
  }
);

/**
 * Starts the caller's session again: every checked answer goes, and a session frozen from an earlier
 * release freezes the active one, so starting again also brings the section's current questions.
 */
export const restartPracticeSession = Effect.fn("practice.session.restart")(
  function* (
    userId: Id<"users">,
    sessionId: Id<"practiceSessions">,
    now: number
  ) {
    const session = yield* requirePracticeSession(userId, sessionId);
    const writer = yield* DatabaseWriter;
    const answers = yield* readPracticeAnswers(session);
    yield* Effect.forEach(
      answers,
      (answer) =>
        writer
          .table(practiceAnswersTable)
          .delete(answer._id)
          .pipe(Effect.orDie),
      { concurrency: "unbounded", discard: true }
    );
    const active = yield* loadActiveAssessment();
    if (active.releaseId === session.releaseId) {
      yield* writer
        .table(practiceSessionsTable)
        .patch(session._id, {
          checkedCount: 0,
          lastActivityAt: now,
          startedAt: now,
        })
        .pipe(Effect.orDie);
      return session._id;
    }
    const questions = yield* readPracticeQuestions(session);
    yield* Effect.forEach(
      questions,
      (question) =>
        writer
          .table(practiceQuestionsTable)
          .delete(question._id)
          .pipe(Effect.orDie),
      { concurrency: "unbounded", discard: true }
    );
    const frozen = yield* freezeSection({
      countryKey: session.countryKey,
      examKey: session.examKey,
      locale: session.appLocale,
      sectionKey: session.sectionKey,
      setKey: session.setKey,
      trackKey: session.trackKey,
    });
    // The session keeps its language while the release still writes the section in it.
    const questionLanguage = Arr.contains(
      frozen.languages,
      session.questionLanguage
    )
      ? session.questionLanguage
      : yield* chooseStartLanguage({
          attempt: session,
          chosen: undefined,
          languages: frozen.languages,
          now,
        }).pipe(
          // No language is chosen here, so none can be refused.
          Effect.catchTag("TryoutRuntimeError", Effect.die)
        );
    yield* writer
      .table(practiceSessionsTable)
      .patch(session._id, {
        assessmentSnapshotId: frozen.active.snapshotId,
        checkedCount: 0,
        lastActivityAt: now,
        paper: { hash: frozen.paper.hash, id: frozen.paper.paper.id },
        questionCount: frozen.places.length,
        questionLanguage,
        releaseId: frozen.active.releaseId,
        startedAt: now,
      })
      .pipe(Effect.orDie);
    yield* writeQuestions(session._id, frozen.places);
    return session._id;
  }
);
