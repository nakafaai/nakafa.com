import type {
  ExamQuestionsDoc,
  ExamSittingsDoc,
  ExamsDoc,
} from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import examSittingsTable from "@repo/backend/confect/_generated/tables/examSittings";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import { AccessDenied } from "@repo/backend/confect/access/errors";
import type { ScheduleGap } from "@repo/backend/confect/exams/parts";
import { promptEmpty, questionGap } from "@repo/backend/confect/exams/parts";
import type { QuestionView } from "@repo/backend/confect/exams/question";
import { questionView } from "@repo/backend/confect/exams/question";
import { sittingAuthority } from "@repo/backend/confect/exams/sittings/authority";
import {
  QuestionsUnready,
  ScheduleInvalid,
} from "@repo/backend/confect/exams/sittings/errors";
import { currentPrompt } from "@repo/backend/confect/exams/sittings/prompt";
import type {
  RoomName,
  SittingGroup,
} from "@repo/backend/confect/exams/sittings/schema";
import {
  scheduleClose,
  scheduleOpen,
} from "@repo/backend/confect/exams/sittings/timers";
import {
  drawToken,
  sealToken,
  tokenHash,
} from "@repo/backend/confect/exams/sittings/token";
import type { TenantActor } from "@repo/backend/confect/journal/schema";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import { scheduleSittingNotices } from "@repo/backend/confect/notifications/sittings";
import { personActor } from "@repo/backend/confect/tenancy/actor";
import { authorizeScope } from "@repo/backend/confect/tenancy/authority";
import { readTenantKeys } from "@repo/backend/confect/vault/keys";
import { Array as Arr, Clock, Effect, Option } from "effect";

/**
 * How long before the scheduling a sitting may have opened. An opening that is more than
 * this far in the past is refused, so a schedule never opens a sitting whose time has passed.
 */
const OPEN_PAST_LIMIT_MS = 60_000;

/** The unit and the cohort that a sitting holds, as its row stores them. */
type Place = Pick<ExamSittingsDoc, "cohortId" | "unitId">;

/**
 * The unit and the cohort that a sitting holds. A unit sitting holds no cohort. A cohort
 * sitting takes its unit from the cohort. The caller must be allowed to edit the unit, and
 * the cohort must be active in an active period, so a planned or an archived period takes
 * no sitting.
 */
const placeOf = Effect.fn("exams.sittings.schedule.place")(function* (
  group: typeof SittingGroup.Type,
  tenantId: ExamsDoc["tenantId"]
) {
  if (group.kind === "unit") {
    yield* authorizeScope("exam.edit", { kind: "unit", unitId: group.unitId });
    return { cohortId: null, unitId: group.unitId };
  }
  const found = yield* (yield* DatabaseReader)
    .table(tenantCohortsTable)
    .get(group.cohortId)
    .pipe(Effect.catchTag("DocumentDecodeError", Effect.die), Effect.option);
  const cohort = Option.filter(found, (row) => row.tenantId === tenantId);
  if (Option.isNone(cohort)) {
    return yield* new AccessDenied({ action: "exam.edit", reason: "resource" });
  }
  yield* authorizeScope("exam.edit", {
    kind: "unit",
    unitId: cohort.value.unitId,
  });
  const period = yield* (yield* DatabaseReader)
    .table(tenantPeriodsTable)
    .get(cohort.value.periodId)
    .pipe(Effect.orDie);
  if (cohort.value.status !== "active" || period.status !== "active") {
    return yield* new ScheduleInvalid({ reason: "cohort" });
  }
  return { cohortId: cohort.value._id, unitId: cohort.value.unitId };
});

/**
 * The gap of one question, or none when it is ready: what `questionGap` reads in the question, and then its prompt,
 * read last so a question with another gap reads no document. A prompt the server is still folding has been written.
 */
const gapOf = Effect.fn("exams.sittings.schedule.gap")(function* (
  view: QuestionView
) {
  const gap = questionGap(view);
  if (Option.isSome(gap)) {
    return Option.some<ScheduleGap>(gap.value);
  }
  const empty = yield* currentPrompt(view.prompt).pipe(
    Effect.map(promptEmpty),
    Effect.catchTag("FoldPending", () => Effect.succeed(false))
  );
  return empty ? Option.some<ScheduleGap>("prompt") : Option.none();
});

/**
 * Refuses a schedule while a question is not ready to be sat (`gapOf`): a part of it shows nothing, it needs a key
 * and has none that fits, or its prompt has no words. An essay needs no key, since the teacher scores it. The reply
 * names each such question by its order number, counted from one, with its gap (round 2, decision 10).
 */
const questionsReady = Effect.fn("exams.sittings.schedule.ready")(function* (
  questions: readonly ExamQuestionsDoc["_id"][]
) {
  const reader = yield* DatabaseReader;
  const gaps = yield* Effect.forEach(questions, (id, index) =>
    reader
      .table(examQuestionsTable)
      .get(id)
      .pipe(
        Effect.orDie,
        Effect.flatMap(questionView),
        Effect.flatMap(gapOf),
        Effect.map(Option.map((gap) => ({ gap, number: index + 1 })))
      )
  );
  const unready = Arr.getSomes(gaps);
  if (unready.length > 0) {
    return yield* new QuestionsUnready({ questions: unready });
  }
});

/**
 * Schedules the jobs of a sitting at its times: its opening, its closing, and the notices to its students and
 * their guardians before it opens. The caller stores them on the row, so a cancel or a new time cancels them.
 */
export const sittingJobs = Effect.fn("exams.sittings.jobs")(function* (
  sitting: Pick<ExamSittingsDoc, "_id" | "closesAt" | "opensAt" | "unitId">
) {
  const openJob = yield* scheduleOpen(sitting._id, sitting.opensAt);
  const closeJob = yield* scheduleClose(sitting._id, sitting.closesAt);
  const noticeJobs = yield* scheduleSittingNotices(sitting);
  return [openJob, closeJob, ...noticeJobs];
});

/**
 * Refuses the times of a sitting unless its closing comes after its opening, and its opening is at most
 * OPEN_PAST_LIMIT_MS in the past, so neither a schedule nor a new time opens a sitting whose time has passed.
 */
export const checkTimes = Effect.fn("exams.sittings.times")(function* (
  opensAt: number,
  closesAt: number
) {
  if (!(opensAt < closesAt)) {
    return yield* new ScheduleInvalid({ reason: "closesAt" });
  }
  const now = yield* Clock.currentTimeMillis;
  if (opensAt < now - OPEN_PAST_LIMIT_MS) {
    return yield* new ScheduleInvalid({ reason: "opensAt" });
  }
});

/**
 * Writes one sitting of an exam in its place, with a new token, and schedules its opening
 * and its closing. The caller checks the times and the place. The token is hashed and
 * sealed under the school key, and the journal records the schedule under the actor that
 * asked for it: a Person, or the system for acceptance seeds (ADR 0013, ADR 0030). The
 * exam keeps taking changes until a sitting of it closes (ADR 0031).
 */
export const createSitting = Effect.fn("exams.sittings.create")(
  function* (args: {
    readonly actor: typeof TenantActor.Type;
    readonly closesAt: number;
    readonly exam: ExamsDoc;
    readonly opensAt: number;
    readonly place: Place;
    readonly room: typeof RoomName.Type;
    readonly tenantId: ExamsDoc["tenantId"];
  }) {
    yield* questionsReady(args.exam.questions);
    const now = yield* Clock.currentTimeMillis;
    // The placeholders are replaced below, in the same transaction, once the row has the
    // ID that the token is bound to.
    const id = yield* (yield* DatabaseWriter)
      .table(examSittingsTable)
      .insert({
        closesAt: args.closesAt,
        cohortId: args.place.cohortId,
        examId: args.exam._id,
        jobs: [],
        opensAt: args.opensAt,
        room: args.room,
        ...(args.actor.kind === "person" ? { scheduledBy: args.actor.id } : {}),
        state: "scheduled",
        tenantId: args.tenantId,
        tokenHash: "",
        tokenIssuedAt: now,
        tokenSealed: new ArrayBuffer(0),
        unitId: args.place.unitId,
      })
      .pipe(Effect.orDie);
    const token = yield* drawToken().pipe(Effect.orDie);
    const keys = yield* readTenantKeys(args.tenantId).pipe(Effect.orDie);
    const hash = yield* tokenHash(keys, id, token).pipe(Effect.orDie);
    const sealed = yield* sealToken(keys, id, token).pipe(Effect.orDie);
    const jobs = yield* sittingJobs({
      _id: id,
      closesAt: args.closesAt,
      opensAt: args.opensAt,
      unitId: args.place.unitId,
    });
    yield* (yield* DatabaseWriter)
      .table(examSittingsTable)
      .patch(id, {
        jobs,
        tokenHash: hash,
        tokenSealed: sealed,
      })
      .pipe(Effect.orDie);
    const row = yield* (yield* DatabaseReader)
      .table(examSittingsTable)
      .get(id)
      .pipe(Effect.orDie);
    yield* sittingAuthority.record(
      args.actor,
      { ...row, exam: args.exam },
      { type: "sitting.schedule" }
    );
    return { id, token };
  }
);

/**
 * Creates a sitting of an exam for one group in one room, with a new token, and schedules
 * its opening and its closing (ADR 0013). The closing must come after the opening, and the
 * opening may be at most a minute in the past. The token is returned to the proctor who
 * schedules it, and only as a keyed hash and a sealed copy is it kept.
 */
export const scheduleSitting = Effect.fn("exams.sittings.schedule")(
  function* (args: {
    closesAt: number;
    exam: ExamsDoc;
    group: typeof SittingGroup.Type;
    opensAt: number;
    room: typeof RoomName.Type;
  }) {
    yield* checkTimes(args.opensAt, args.closesAt);
    const member = yield* Member;
    const tenantId = member.tenant._id;
    const place = yield* placeOf(args.group, tenantId);
    return yield* createSitting({
      actor: personActor(member.person),
      closesAt: args.closesAt,
      exam: args.exam,
      opensAt: args.opensAt,
      place,
      room: args.room,
      tenantId,
    });
  }
);
