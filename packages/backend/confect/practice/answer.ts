import type {
  AppLocaleCode,
  ContentLanguage,
} from "@nakafa/aksara-contracts/locale";
import type { Docs } from "@repo/backend/confect/_generated/docs";
import type { Id } from "@repo/backend/confect/_generated/id";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import practiceAnswersTable from "@repo/backend/confect/_generated/tables/practiceAnswers";
import practiceQuestionsTable from "@repo/backend/confect/_generated/tables/practiceQuestions";
import practiceSessionsTable from "@repo/backend/confect/_generated/tables/practiceSessions";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import type { QuestionResponse } from "@repo/backend/confect/assessment/parts";
import { verdictOf } from "@repo/backend/confect/assessment/verdict";
import {
  findPracticeSession,
  readPracticeAnswers,
  readPracticeQuestions,
  requirePracticeSession,
} from "@repo/backend/confect/practice/session";
import type { PracticeTarget } from "@repo/backend/confect/practice/sessions.spec";
import { PracticeError } from "@repo/backend/confect/practice/sessions.spec";
import { gradeAnswer } from "@repo/backend/confect/tryouts/response/answer";
import {
  findActiveExplanationSnapshotId,
  readExplanation,
} from "@repo/backend/confect/tryouts/rows";
import { readQuestionBody } from "@repo/backend/confect/tryouts/runtime/bodies";
import { isTryoutReviewPreviewQuestion } from "@repo/backend/confect/tryouts/runtime/content";
import { readPlacedQuestion } from "@repo/backend/confect/tryouts/runtime/question";
import { placeVersion } from "@repo/backend/confect/tryouts/runtime/version";
import { Array as Arr, Effect, HashMap, Option } from "effect";

/** A question of the caller's practice, with its session, refused as missing when either is not theirs. */
const requirePracticeQuestion = Effect.fn("practice.answer.question")(
  function* (userId: Id<"users">, questionId: Id<"practiceQuestions">) {
    const question = yield* (yield* DatabaseReader)
      .table(practiceQuestionsTable)
      .get(questionId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (question === null) {
      return yield* new PracticeError({
        code: "PRACTICE_MISSING",
        message: "This practice question does not exist.",
      });
    }
    const session = yield* requirePracticeSession(
      userId,
      question.practiceSessionId
    );
    return { question, session };
  }
);

/** The answer a question was checked with, if it was. */
const findAnswer = Effect.fn("practice.answer.find")(function* (
  questionId: Id<"practiceQuestions">
) {
  return yield* (yield* DatabaseReader)
    .table(practiceAnswersTable)
    .get("by_practiceQuestionId", questionId)
    .pipe(
      Effect.asSome,
      Effect.catchTag("GetByIndexFailure", () => Effect.succeedNone),
      Effect.orDie
    );
});

/**
 * Checks one question of the caller's practice: the frozen interactions, keys and rules grade the response, a
 * question of several part by part, as a try-out's do (`gradeAnswer`), and the answer is kept, which makes the
 * question final for its session.
 */
export const checkPracticeAnswer = Effect.fn("practice.answer.check")(
  function* (
    userId: Id<"users">,
    questionId: Id<"practiceQuestions">,
    response: QuestionResponse,
    now: number
  ) {
    const { question, session } = yield* requirePracticeQuestion(
      userId,
      questionId
    );
    if (Option.isSome(yield* findAnswer(question._id))) {
      return yield* new PracticeError({
        code: "PRACTICE_CHECKED",
        message: "This question was already checked.",
      });
    }
    const graded = yield* Effect.fromResult(
      gradeAnswer(yield* readPlacedQuestion(question), response)
    );
    const writer = yield* DatabaseWriter;
    yield* writer
      .table(practiceAnswersTable)
      .insert({
        checkedAt: now,
        grade: graded.grade,
        practiceQuestionId: question._id,
        practiceSessionId: session._id,
        response: graded.response,
      })
      .pipe(Effect.orDie);
    yield* writer
      .table(practiceSessionsTable)
      .patch(session._id, {
        checkedCount: session.checkedCount + 1,
        lastActivityAt: now,
      })
      .pipe(Effect.orDie);
    return { verdict: verdictOf(graded.grade) };
  }
);

/** The caller's practice of one section as they work through it, or none before they open it. */
export const readPracticeState = Effect.fn("practice.answer.state")(function* (
  userId: Id<"users">,
  target: PracticeTarget
) {
  const found = yield* findPracticeSession(userId, target);
  if (Option.isNone(found)) {
    return null;
  }
  const session = found.value;
  const [questions, answers] = yield* Effect.all([
    readPracticeQuestions(session),
    readPracticeAnswers(session),
  ]);
  const byQuestion = HashMap.fromIterable(
    Arr.map(answers, (answer) => [answer.practiceQuestionId, answer] as const)
  );
  return {
    questions: Arr.map(questions, (question) => ({
      answer: byQuestion.pipe(
        HashMap.get(question._id),
        Option.map(({ checkedAt, grade, response }) => ({
          checkedAt,
          grade,
          response,
        })),
        Option.getOrNull
      ),
      questionId: question._id,
      questionOrder: question.questionOrder,
    })),
    sessionId: session._id,
  };
});

/** A question's version in the language its session reads in (`placeVersion`). */
const readSessionVersion = (
  snapshotId: string,
  question: Pick<Docs["practiceQuestions"], "versions">,
  language: ContentLanguage
) =>
  placeVersion(snapshotId, question, language).pipe(
    // The session's language is one of its section's, and every question holds a version in it.
    Effect.catchTag("TryoutRuntimeError", Effect.die)
  );

/** The bodies of the caller's session's questions, without their keys, which a page reads once. */
export const readPracticeContent = Effect.fn("practice.answer.content")(
  function* (
    userId: Id<"users">,
    sessionId: Id<"practiceSessions">,
    appLocale: AppLocaleCode
  ) {
    const session = yield* requirePracticeSession(userId, sessionId);
    const questions = yield* readPracticeQuestions(session);
    return yield* Effect.forEach(
      questions,
      (question) =>
        Effect.gen(function* () {
          const [placed, version] = yield* Effect.all([
            readPlacedQuestion(question),
            readSessionVersion(
              session.assessmentSnapshotId,
              question,
              session.questionLanguage
            ),
          ]);
          const body = yield* readQuestionBody({
            activeSnapshotId: Option.none(),
            appLocale,
            question: placed,
            reviewed: false,
            version,
          });
          return { body, questionId: question._id, versionHash: version.hash };
        }),
      { concurrency: "unbounded" }
    );
  }
);

/**
 * A checked question's key and explanation, for a reader who may read them: a Pro learner, or anyone on the
 * section's free samples (D2). A question that was not checked, or one the reader may not read, has none.
 */
export const readPracticeExplanation = Effect.fn("practice.answer.explain")(
  function* (
    userId: Id<"users">,
    questionId: Id<"practiceQuestions">,
    appLocale: AppLocaleCode
  ) {
    const { question, session } = yield* requirePracticeQuestion(
      userId,
      questionId
    );
    if (Option.isNone(yield* findAnswer(question._id))) {
      return null;
    }
    const user = yield* (yield* DatabaseReader)
      .table(usersTable)
      .get(userId)
      .pipe(Effect.orDie);
    if (
      user.plan !== "pro" &&
      !isTryoutReviewPreviewQuestion(question.questionOrder)
    ) {
      return null;
    }
    const [placed, version, activeSnapshotId] = yield* Effect.all([
      readPlacedQuestion(question),
      readSessionVersion(
        session.assessmentSnapshotId,
        question,
        session.questionLanguage
      ),
      findActiveExplanationSnapshotId(),
    ]);
    const explanation = yield* readExplanation({
      activeSnapshotId,
      fallbackSnapshotId: session.assessmentSnapshotId,
      language: appLocale,
      versionHash: version.hash,
    });
    return {
      ...(Option.isSome(explanation) ? { explanation: explanation.value } : {}),
      keys: Arr.map(placed.interactions, ({ key }) => key),
    };
  }
);
