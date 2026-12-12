import type {
  ExamAttemptsDoc,
  ExamQuestionsDoc,
  ExamSittingsDoc,
} from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import examAnswersTable from "@repo/backend/confect/_generated/tables/examAnswers";
import examAttemptsTable from "@repo/backend/confect/_generated/tables/examAttempts";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import examResultsTable from "@repo/backend/confect/_generated/tables/examResults";
import examSignalsTable from "@repo/backend/confect/_generated/tables/examSignals";
import examsTable from "@repo/backend/confect/_generated/tables/exams";
import { questionView } from "@repo/backend/confect/exams/question";
import { scoreResponse } from "@repo/backend/confect/exams/results/score";
import { integrityOf } from "@repo/backend/confect/exams/sittings/away";
import { Effect, Option } from "effect";

/**
 * Scores one question of a submitted attempt. The response is the one the attempt saved, and an
 * unanswered question has none, so it scores `incorrect`.
 */
const recordQuestion = Effect.fn("exams.results.record.question")(function* (
  attempt: ExamAttemptsDoc,
  sitting: ExamSittingsDoc,
  questionId: ExamQuestionsDoc["_id"]
) {
  const reader = yield* DatabaseReader;
  const question = yield* reader
    .table(examQuestionsTable)
    .get(questionId)
    .pipe(Effect.orDie);
  const view = yield* questionView(question);
  const saved = yield* reader
    .table(examAnswersTable)
    .index("by_attemptId_and_questionId", (query) =>
      query.eq("attempt", attempt._id).eq("question", questionId)
    )
    .first()
    .pipe(Effect.orDie);
  const response = Option.match(saved, {
    onNone: () => [],
    onSome: (answer) => answer.response,
  });
  const { points, verdict } = scoreResponse(view, response);
  yield* (yield* DatabaseWriter)
    .table(examResultsTable)
    .insert({
      attempt: attempt._id,
      person: attempt.person,
      points,
      question: questionId,
      response,
      sitting: sitting._id,
      tenantId: attempt.tenantId,
      verdict,
    })
    .pipe(Effect.orDie);
});

/**
 * Scores a submitted attempt: one result row for each question of its sitting's exam, and its integrity
 * indication, written in the caller's transaction with the submission. The callers run it only when the attempt moves to
 * submitted, and submitted is final, so a retried submission writes no second row (ADR 0031, section 8).
 */
export const recordResults = Effect.fn("exams.results.record")(function* (
  attempt: ExamAttemptsDoc,
  sitting: ExamSittingsDoc
) {
  const exam = yield* (yield* DatabaseReader)
    .table(examsTable)
    .get(sitting.examId)
    .pipe(Effect.orDie);
  yield* Effect.forEach(exam.questions, (questionId) =>
    recordQuestion(attempt, sitting, questionId)
  );
  yield* recordIntegrity(attempt);
});

/** The most signals an attempt's integrity indication reads, so the read at submit stays bounded. */
const INTEGRITY_SIGNAL_MAX = 1000;

/**
 * Writes the integrity indication of a submitted attempt once (K25): its exits and its seconds away in
 * all, from its first `INTEGRITY_SIGNAL_MAX` signals in time order, so the results never read the signals.
 */
const recordIntegrity = Effect.fn("exams.results.record.integrity")(function* (
  attempt: ExamAttemptsDoc
) {
  const signals = yield* (yield* DatabaseReader)
    .table(examSignalsTable)
    .index("by_attemptId_and_at", (query) => query.eq("attempt", attempt._id))
    .take(INTEGRITY_SIGNAL_MAX)
    .pipe(Effect.orDie);
  yield* (yield* DatabaseWriter)
    .table(examAttemptsTable)
    .patch(attempt._id, { integrity: integrityOf(signals) })
    .pipe(Effect.orDie);
});
