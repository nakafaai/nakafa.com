import type { Id } from "@repo/backend/confect/_generated/id";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tryoutAttemptPlacements from "@repo/backend/confect/_generated/tables/tryoutAttemptPlacements";
import tryoutAttemptPlacementsTable from "@repo/backend/confect/_generated/tables/tryoutAttemptPlacements";
import tryoutAttempts from "@repo/backend/confect/_generated/tables/tryoutAttempts";
import tryoutAttemptsTable from "@repo/backend/confect/_generated/tables/tryoutAttempts";
import tryoutResponses from "@repo/backend/confect/_generated/tables/tryoutResponses";
import tryoutResponsesTable from "@repo/backend/confect/_generated/tables/tryoutResponses";
import tryoutSectionAttempts from "@repo/backend/confect/_generated/tables/tryoutSectionAttempts";
import { setAssessmentFlag } from "@repo/backend/confect/assessment/flags";
import { make } from "@repo/backend/confect/assessment/gate/admit";
import type { EndReason } from "@repo/backend/confect/assessment/gate/end";
import type { Version } from "@repo/backend/confect/assessment/gate/rules";
import { rules } from "@repo/backend/confect/assessment/gate/rules";
import { Answerable } from "@repo/backend/confect/assessment/gate/store";
import type {
  SectionStart,
  SectionTarget,
} from "@repo/backend/confect/tryouts/mutations/sections.spec";
import {
  toTryoutFailure,
  toTryoutStale,
} from "@repo/backend/confect/tryouts/refusal";
import type { GradedAnswer } from "@repo/backend/confect/tryouts/response/answer";
import {
  gradeAnswer,
  writeAnswer,
} from "@repo/backend/confect/tryouts/response/answer";
import {
  indexTryoutResponses,
  requireTryoutResponseSection,
} from "@repo/backend/confect/tryouts/response/integrity";
import type {
  SaveTryoutResponseArgs,
  TryoutFlagArgs,
} from "@repo/backend/confect/tryouts/response/spec";
import { toTryoutResponseError } from "@repo/backend/confect/tryouts/response/spec";
import { readVersion } from "@repo/backend/confect/tryouts/response/version";
import { toTryoutRuntimeError } from "@repo/backend/confect/tryouts/runtime/error";
import { finalizeSectionAttempt } from "@repo/backend/confect/tryouts/runtime/finish";
import { readPlacedQuestion } from "@repo/backend/confect/tryouts/runtime/question";
import {
  loadSectionAttempt,
  startSectionAttempt,
} from "@repo/backend/confect/tryouts/runtime/section/start";
import type { TryoutStatus } from "@repo/backend/confect/tryouts/status";
import { Array as Arr, Effect, flow, Option, Schema } from "effect";

/** The rows an admitted try-out finish works on. */
const Live = Schema.Struct({
  attempt: tryoutAttempts.Doc,
  section: tryoutSectionAttempts.Doc,
});
type Live = typeof Live.Type;

/**
 * The rows an admitted try-out answer works on, beside what the gate checks:
 * its frozen placement, which grades the answer, its stored answer, and the
 * version of the question's latest write.
 */
const Answering = Schema.Struct({
  ...Live.fields,
  ...Answerable.fields,
  placement: tryoutAttemptPlacements.Doc,
  stored: Schema.Option(tryoutResponses.Doc),
});
type Answering = typeof Answering.Type;

/** A consumer try-out attempt as the gate sees it: bound to no device, and never locked. */
function attemptOf(attempt: Live["attempt"]) {
  return {
    binding: { kind: "free" } as const,
    deadline: attempt.expiresAt,
    state: attemptStateOf(attempt.status),
  };
}

/** The gate's state of a try-out attempt or section: in progress, submitted once completed, expired when its time ran out. */
export function attemptStateOf(status: TryoutStatus) {
  if (status === "in-progress") {
    return "inProgress" as const;
  }
  return status === "completed" ? ("submitted" as const) : ("expired" as const);
}

/** Reads one attempt by ID, none when it does not exist. Storage failures die; each write masks them. */
const loadAttempt = Effect.fn("tryouts.gate.loadAttempt")(function* (
  attemptId: Id<"tryoutAttempts">
) {
  const reader = yield* DatabaseReader;
  return yield* reader
    .table(tryoutAttemptsTable)
    .get(attemptId)
    .pipe(
      Effect.asSome,
      Effect.catchTag("GetByIdFailure", () => Effect.succeedNone),
      Effect.orDie
    );
});

/** Reads one section by its attempt-owned key, none unless it is running. Storage failures die like those of the other loads. */
const loadRunning = Effect.fn("tryouts.gate.loadRunning")(function* (
  attemptId: Id<"tryoutAttempts">,
  sectionKey: string
) {
  const section = yield* loadSectionAttempt({ attemptId, sectionKey }).pipe(
    Effect.orDie
  );
  return Option.filter(
    Option.fromNullOr(section),
    ({ status }) => status === "in-progress"
  );
});

/** Reads the stored responses of one placement, at most two so a duplicate shows. */
const loadResponses = Effect.fn("tryouts.gate.loadResponses")(function* (
  placementId: Id<"tryoutAttemptPlacements">
) {
  const reader = yield* DatabaseReader;
  return yield* reader
    .table(tryoutResponsesTable)
    .index("by_placementId", (query) => query.eq("placementId", placementId))
    .take(2)
    .pipe(Effect.orDie);
});

/**
 * Checks a running section against its attempt's frozen section. The section was found by the
 * placement's own attempt and section key, so the placement belongs to it. It reads nothing, so it
 * runs before the deadline.
 */
const verifySection = Effect.fn("tryouts.gate.verifySection")(function* (
  attempt: Live["attempt"],
  section: Live["section"]
) {
  yield* requireTryoutResponseSection(attempt, section);
});

/**
 * Reads the question's stored answer and checks it against its links and
 * frozen grade. It runs only after the deadline passed unrefused, as the
 * answer write of the try-out runtime always did, so an answer that arrives
 * too late is refused for its time before the stored rows are read.
 */
const loadAnswering = Effect.fn("tryouts.gate.loadAnswering")(function* (
  attempt: Live["attempt"],
  section: Live["section"],
  placement: Answering["placement"]
) {
  const responses = yield* loadResponses(placement._id);
  yield* indexTryoutResponses({
    attemptId: attempt._id,
    links: [{ placement, sectionAttemptId: section._id }],
    responses,
  });
  const stored = Arr.head(responses);
  return {
    attempt,
    placement,
    section,
    stored,
    version: readVersion(placement, stored),
  };
});

/**
 * The target of one write to a question: its placement and attempt, then, only
 * for the attempt's owner, its running section, whose `live` rows load last.
 */
const loadPlacement = Effect.fn("tryouts.gate.loadPlacement")(function* <
  L,
  LE,
  LR,
>(
  placementId: Id<"tryoutAttemptPlacements">,
  live: (
    attempt: Live["attempt"],
    section: Live["section"],
    placement: Answering["placement"]
  ) => Effect.Effect<L, LE, LR>
) {
  const reader = yield* DatabaseReader;
  const placement = yield* reader
    .table(tryoutAttemptPlacementsTable)
    .get(placementId)
    .pipe(
      Effect.asSome,
      Effect.catchTag("GetByIdFailure", () => Effect.succeedNone),
      Effect.orDie
    );
  if (Option.isNone(placement)) {
    return Option.none();
  }
  const placed = placement.value;
  const attempt = yield* loadAttempt(placed.tryoutAttemptId);
  return Option.map(attempt, (loaded) => ({
    attempt: attemptOf(loaded),
    owner: loaded.userId,
    section: loadRunning(loaded._id, placed.sectionKey).pipe(
      Effect.map(
        Option.map((section) => ({
          deadline: section.expiresAt,
          live: live(loaded, section, placed),
          verify: verifySection(loaded, section),
        }))
      )
    ),
  }));
});

/** The target of one finish: its attempt, then, only for its owner, its running section. */
const loadSection = Effect.fn("tryouts.gate.loadSection")(function* (
  target: SectionTarget
) {
  const attempt = yield* loadAttempt(target.attemptId);
  return Option.map(attempt, (loaded) => ({
    attempt: attemptOf(loaded),
    owner: loaded.userId,
    section: loadRunning(loaded._id, target.sectionKey).pipe(
      Effect.map(
        Option.map((section) => ({
          deadline: section.expiresAt,
          live: Effect.succeed({ attempt: loaded, section }),
          verify: Effect.void,
        }))
      )
    ),
  }));
});

/**
 * The target of one section start: its attempt, then, only for its owner, the
 * attempt itself. The section does not run yet, so the attempt's deadline bounds it
 * and `startSectionAttempt` reads what the section's own rows say.
 */
const loadStarting = Effect.fn("tryouts.gate.loadStarting")(function* (
  attemptId: Id<"tryoutAttempts">
) {
  const attempt = yield* loadAttempt(attemptId);
  return Option.map(attempt, (loaded) => ({
    attempt: attemptOf(loaded),
    owner: loaded.userId,
    section: Effect.succeedSome({
      deadline: loaded.expiresAt,
      live: Effect.succeed(loaded),
      verify: Effect.void,
    }),
  }));
});

/** Ends one running section and scores it, the attempt too once every section ended. */
const finishSection = Effect.fn("tryouts.gate.finishSection")(function* (
  live: Live,
  reason: EndReason,
  now: number
) {
  yield* finalizeSectionAttempt({
    attempt: live.attempt,
    endReason: reason,
    now,
    section: live.section,
  });
});

const gate = make({
  answer: (
    live: Answering,
    answer: Option.Option<GradedAnswer>,
    now: number,
    version: Version
  ) =>
    writeAnswer({
      answer,
      now,
      placement: live.placement,
      section: live.section,
      stored: live.stored,
      version,
    }),
  finish: finishSection,
  placement: (placementId: Id<"tryoutAttemptPlacements">) =>
    loadPlacement(placementId, loadAnswering),
  section: loadSection,
  writeAllowance: 0,
});

/** What a flag needs once admitted: the attempt and the question's placement, and no answer rows. */
const loadFlagging = (
  attempt: Live["attempt"],
  _section: Live["section"],
  placement: Answering["placement"]
) => Effect.succeed({ attempt, placement });

/**
 * Consumer try-out writes admitted through the live-attempt gate (ADR 0013).
 * Each fails only with errors its function already declares; unexpected
 * storage failures are masked with their cause kept.
 *
 * This file is the try-out store of the gate, not a second guard sequence
 * (ADR 0013, ADR 0031).
 */
export const tryoutGate = {
  /** Saves, replaces, or clears (`null`) one answer of the caller's running section. */
  answer: Effect.fn("tryouts.gate.answer")(
    function* (owner: Id<"users">, args: SaveTryoutResponseArgs) {
      yield* gate.answer({
        device: Option.none(),
        owner,
        placement: args.placementId,
        value: (live) =>
          Option.fromNullOr(args.response).pipe(
            Option.map((response) =>
              Effect.flatMap(readPlacedQuestion(live.placement), (question) =>
                Effect.fromResult(gradeAnswer(question, response))
              )
            ),
            Effect.transposeOption
          ),
        version: args.version,
      });
    },
    Effect.catchTags({
      AttemptRefused: flow(toTryoutFailure.answer, Effect.fail),
      Stale: flow(toTryoutStale, Effect.fail),
    }),
    Effect.catchDefect(flow(toTryoutResponseError, Effect.fail))
  ),
  /**
   * Flags or unflags one question of the caller's running section to come back
   * to, in the flags table that school sittings share (ADR 0031). The flag rule
   * admits it until the live deadline, and a flag carries no version: a repeated
   * flag or unflag changes nothing.
   */
  flag: Effect.fn("tryouts.gate.flag")(
    function* (owner: Id<"users">, args: TryoutFlagArgs) {
      const load = loadPlacement(args.placementId, loadFlagging);
      // TypeScript 7.1 cannot infer the stage's types from this load: the flag step
      // never fails, so the section check's error is named here beside the load's.
      const { live } = yield* gate.admit<
        Effect.Success<ReturnType<typeof loadFlagging>>,
        | Effect.Error<typeof load>
        | Effect.Error<ReturnType<typeof verifySection>>,
        Effect.Services<typeof load>
      >(rules.flag, owner, Option.none(), load);
      yield* setAssessmentFlag({
        attempt: live.attempt._id,
        flagged: args.flagged,
        kind: "tryout",
        question: live.placement._id,
      });
    },
    Effect.catchTag(
      "AttemptRefused",
      flow(toTryoutFailure.answer, Effect.fail)
    ),
    Effect.catchDefect(flow(toTryoutResponseError, Effect.fail))
  ),
  /**
   * Opens one section of the caller's attempt and starts its timer. Every way into
   * a section passes here: the section's page, an entry that resumes an attempt,
   * and the entry section of a new one.
   */
  startSection: Effect.fn("tryouts.gate.startSection")(
    function* (owner: Id<"users">, target: SectionStart) {
      const { live, now } = yield* gate.admit(
        rules.start,
        owner,
        Option.none(),
        loadStarting(target.attemptId)
      );
      return yield* startSectionAttempt({
        attempt: live,
        now,
        questionLanguage: target.questionLanguage,
        sectionKey: target.sectionKey,
      });
    },
    Effect.catchTag("AttemptRefused", flow(toTryoutFailure.start, Effect.fail)),
    Effect.catchDefect(flow(toTryoutRuntimeError, Effect.fail))
  ),
  /** Ends and scores the caller's running section. */
  finish: Effect.fn("tryouts.gate.finish")(
    function* (owner: Id<"users">, section: SectionTarget) {
      yield* gate.finish({
        device: Option.none(),
        owner,
        section,
        settled: "refuse",
      });
    },
    Effect.catchTag(
      "AttemptRefused",
      flow(toTryoutFailure.finish, Effect.fail)
    ),
    Effect.catchDefect(flow(toTryoutRuntimeError, Effect.fail))
  ),
};
