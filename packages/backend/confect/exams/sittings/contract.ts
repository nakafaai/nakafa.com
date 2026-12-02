import { InteractionSchema } from "@nakafa/aksara-contracts/assessment/interaction";
import { Id } from "@repo/backend/confect/_generated/id";
import { entries } from "@repo/backend/confect/access/catalog";
import { Kind } from "@repo/backend/confect/access/kind";
import { Version } from "@repo/backend/confect/assessment/gate/rules";
import { ExamResponse } from "@repo/backend/confect/assessment/response";
import { ExamTitle } from "@repo/backend/confect/exams/exam";
import { PlayableMedia } from "@repo/backend/confect/exams/media";
import {
  AttemptState,
  RoomName,
  SignalKind,
  SittingState,
} from "@repo/backend/confect/exams/sittings/schema";
import { CohortName } from "@repo/backend/confect/tenancy/cohort";
import { TimeZone } from "@repo/backend/confect/tenancy/locale";
import { PersonName } from "@repo/backend/confect/tenancy/schema";
import { MascotCode } from "@repo/mascot/code";
import { Schema } from "effect";

/**
 * The wire contracts of the sitting functions. A spec imports them, so this module holds
 * declarations only: no database read, no write, and no scheduler.
 */

/**
 * The reply to an entry that the server answers: admitted to an attempt, or refused for
 * its token or its tries. A refusal is a value, not an error, so the failed try that it
 * counts stays in the database when the reply is sent (ADR 0013).
 */
export const EnterOutcome = Schema.Union([
  Schema.Struct({
    attempt: Id("examAttempts"),
    deadline: Schema.Finite,
    outcome: Schema.Literal("admitted"),
    /** The server's clock when it admitted the device, so the screen can count down on server time. */
    serverNow: Schema.Finite,
    state: AttemptState,
  }),
  Schema.Struct({
    outcome: Schema.Literal("refused"),
    reason: Schema.Literals(["TokenRefused", "TooManyTries"]),
  }),
]);

/**
 * Why a room's code did not let an account in: no room of the school holds the code, too many
 * wrong codes, the room is not open or is locked, the school on the free plan has no student
 * seat left, or the school does not admit the account as a student (it removed the account's
 * Person, the Person holds a staff role or another class, or its email domain is not the school's).
 */
export const JoinRefusal = Schema.Literals([
  "NotAdmitted",
  "SeatLimit",
  "SittingNotOpen",
  "TokenRefused",
  "TooManyTries",
]);

/**
 * The reply to a room's code: the room it opens, which the account may now enter as a student,
 * or a refusal. A refusal is a value, not an error, so the failed try that a wrong code counts
 * stays in the database when the reply is sent.
 */
export const JoinOutcome = Schema.Union([
  Schema.Struct({
    outcome: Schema.Literal("joined"),
    sittingId: Id("examSittings"),
  }),
  Schema.Struct({ outcome: Schema.Literal("refused"), reason: JoinRefusal }),
]);

/** The sitting actions that a caller may take, which the server computes for each sitting. */
export const SittingAction = Kind.actions(entries, "sitting");

/**
 * One sitting as a dashboard and a student's list show it: its own fields, the title of its
 * exam, and the time zone of its unit, which the sitting's times are read in.
 */
export const SittingView = Schema.Struct({
  closesAt: Schema.Finite,
  cohortId: Schema.NullOr(Id("tenantCohorts")),
  examId: Id("exams"),
  examTitle: ExamTitle,
  id: Id("examSittings"),
  opensAt: Schema.Finite,
  room: RoomName,
  state: SittingState,
  timeZone: TimeZone,
  unitId: Id("tenantUnits"),
});

/**
 * One student the sitting expects, who has not entered it yet: the seat that the proctor sees before
 * the student's attempt exists.
 */
export const ExpectedSeat = Schema.Struct({
  id: Id("tenantPeople"),
  mascot: Schema.NullOr(MascotCode),
  name: PersonName,
});

/**
 * One attempt on the dashboard: its student, its state and deadline, whether the student is away, and
 * the time of the student's start or latest signal. The latest answer is read per seat, through
 * `lastAnswer`, so the page re-runs for signals only.
 */
const DashboardAttempt = Schema.Struct({
  away: Schema.Boolean,
  deadline: Schema.Finite,
  id: Id("examAttempts"),
  lastActiveAt: Schema.Finite,
  latestSignal: Schema.NullOr(
    Schema.Struct({ at: Schema.Finite, kind: SignalKind })
  ),
  mascot: Schema.NullOr(MascotCode),
  name: PersonName,
  state: AttemptState,
});

/**
 * One page of a sitting's attempts, with the sitting itself. `can` lists the sitting actions
 * that the caller may take, `canViewResults` tells whether the caller may read the sitting's
 * results, and `token` is the sitting's token, which only a proctor sees (`null` for a caller
 * who may only view the sitting).
 */
export const DashboardView = Schema.Struct({
  attempts: Schema.Struct({
    continueCursor: Schema.String,
    isDone: Schema.Boolean,
    page: DashboardAttempt.pipe(Schema.Array, Schema.mutable),
  }),
  can: Schema.Array(SittingAction),
  canViewResults: Schema.Boolean,
  sitting: SittingView,
  token: Schema.NullOr(Schema.String),
});

/** One active cohort that a sitting of its unit may run for, as the scheduling dialog lists it. */
export const ScheduleCohort = Schema.Struct({
  id: Id("tenantCohorts"),
  name: CohortName,
});

/** What scheduling returns: the sitting, and its token, which only the proctor sees. */
export const ScheduleResult = Schema.Struct({
  id: Id("examSittings"),
  token: Schema.String,
});

/** The new token that a proctor gets when it is changed, which only the proctor sees. */
export const TokenResult = Schema.Struct({ token: Schema.String });

/** The student's own attempt in a sitting, as the student's screen follows it, or `null` before entry. */
export const HeldAttempt = Schema.Struct({
  deadline: Schema.Finite,
  id: Id("examAttempts"),
  startedAt: Schema.Finite,
  state: AttemptState,
});

/**
 * One sitting as its student sees it: the sitting, and the attempt the student holds in it,
 * whatever the attempt's state, so a reload after a close or a finish still shows how the
 * attempt ended. A student who holds no attempt yet gets `null`.
 */
export const StudentSittingView = Schema.Struct({
  attempt: Schema.NullOr(HeldAttempt),
  sitting: SittingView,
});

/**
 * The student's points in a sitting whose results are released, out of the points of every question of its exam.
 * A student sees no score before the release, so the row holds `null` until then.
 */
const StudentScore = Schema.Struct({
  points: Schema.Int,
  total: Schema.Int,
});

/**
 * One sitting in a student's list: the sitting as `SittingView` shows it, the student's own attempt and its
 * state in it (both `null` before entry), whether the teacher has released its results, and the student's score
 * once they are released. A closed sitting stays in the list while the student's attempt in it is closing or
 * submitted, so the results stay reachable.
 */
export const StudentSittingRow = Schema.Struct({
  ...SittingView.fields,
  attempt: Schema.NullOr(AttemptState),
  attemptId: Schema.NullOr(Id("examAttempts")),
  resultsReleased: Schema.Boolean,
  score: Schema.NullOr(StudentScore),
});

/** One integrity signal of an attempt, as a proctor reads it, newest first in its pages. */
export const SignalView = Schema.Struct({
  at: Schema.Finite,
  kind: SignalKind,
});

/**
 * One question of a student's paper: its number in the exam and its interactions without any
 * answer key. Its prompt is read on its own, by `PromptView`, and what the student saved for it
 * by `SavedView`, so an answer never makes the paper read again. The paper leaves out every part
 * that shows nothing, so a question whose every part is empty holds no interaction.
 */
const PaperQuestion = Schema.Struct({
  id: Id("examQuestions"),
  interactions: Schema.Array(InteractionSchema),
  number: Schema.Int.check(Schema.isGreaterThan(0)),
});

/** The questions of a student's paper, in the order of the exam. */
export const PaperView = Schema.Struct({
  questions: Schema.Array(PaperQuestion),
});

/**
 * What a student saved on the paper of an attempt: each answered question's response with its
 * version, which the next answer of that question numbers one above (ADR 0013), and the
 * questions the student flagged for review. An answer or a flag reads this again, never the paper.
 */
export const SavedView = Schema.Struct({
  answers: Schema.Array(
    Schema.Struct({
      question: Id("examQuestions"),
      response: ExamResponse,
      version: Version,
    })
  ),
  /** The flagged questions, by the ID text that the assessment flags keep for every kind of paper. */
  flagged: Schema.Array(Schema.String),
});

/**
 * One question's prompt and its shared reading, if it has one, as the documents stand now, which is
 * the editor's stored text with every edit after its snapshot applied (ADR 0028), and its media as the paper plays it.
 */
export const PromptView = Schema.Struct({
  media: Schema.Array(PlayableMedia),
  prompt: Schema.String,
  reading: Schema.NullOr(Schema.String),
});

/**
 * One student's screen as the proctor's panel draws it (K25): the question the student's screen shows
 * now, its number, its prompt as JSON text, its interactions without any key, the response the student
 * saved or `null`, and when the student moved there.
 */
export const ScreenView = Schema.Struct({
  at: Schema.Finite,
  interactions: Schema.Array(InteractionSchema),
  number: Schema.Int.check(Schema.isGreaterThan(0)),
  prompt: Schema.String,
  response: Schema.NullOr(ExamResponse),
});

/** One student of a room whose connection went silent, and when it did (K25). */
export const OfflineSeat = Schema.Struct({
  attemptId: Id("examAttempts"),
  since: Schema.Finite,
});

/** How many of a room's seats read each way, which the exam's rooms show at a glance (K26). */
export const RoomSeats = Schema.Struct({
  away: Schema.Finite,
  finished: Schema.Finite,
  locked: Schema.Finite,
  offline: Schema.Finite,
  working: Schema.Finite,
});
