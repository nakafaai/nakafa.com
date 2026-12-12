import type {
  ExamQuestionsDoc,
  ExamsDoc,
} from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import examsTable from "@repo/backend/confect/_generated/tables/exams";
import { dropDocument } from "@repo/backend/confect/editor/deletion";
import { ExamEmpty } from "@repo/backend/confect/exams/errors";
import { Array as Arr, Effect, Option } from "effect";

/** Drops a reading once no question holds it (`dropDocument`). A reading stays while another question reads it. */
export const dropReading = Effect.fn("exams.question.drop.reading")(function* (
  reading: ExamQuestionsDoc["reading"]
) {
  if (reading === undefined) {
    return;
  }
  const holder = yield* (yield* DatabaseReader)
    .table(examQuestionsTable)
    .index("by_reading", (query) => query.eq("reading", reading))
    .first()
    .pipe(Effect.orDie);
  if (Option.isNone(holder)) {
    yield* dropDocument(reading);
  }
});

/**
 * Deletes one question's row. Each document the question owns, its prompt, rubric, and
 * explanation, and its reading when no other question holds it (`dropReading`), is dropped
 * (`dropDocument`): the one owner of document deletion deletes it after a grace that lets every
 * editor still open on it let go first, in scheduled calls of its own, so this transaction stays
 * small whatever the documents' history (ADR 0028). The exam's order is the caller's to keep.
 */
export const dropQuestion = Effect.fn("exams.question.drop")(function* (
  question: Pick<
    ExamQuestionsDoc,
    "_id" | "explanation" | "prompt" | "reading" | "rubric"
  >
) {
  yield* (yield* DatabaseWriter)
    .table(examQuestionsTable)
    .delete(question._id)
    .pipe(Effect.orDie);
  yield* dropReading(question.reading);
  yield* Effect.forEach(
    [question.prompt, question.rubric, question.explanation],
    dropDocument,
    { discard: true }
  );
});

/**
 * Removes one question of an exam with its documents (`dropQuestion`), and takes it out of the
 * exam's order. An exam keeps at least one question, so the last question is refused as
 * `ExamEmpty` before anything is written. Returns the order that is left.
 */
export const removeQuestion = Effect.fn("exams.question.remove")(function* (
  exam: Pick<ExamsDoc, "_id" | "questions">,
  question: ExamQuestionsDoc
) {
  if (exam.questions.length <= 1) {
    return yield* new ExamEmpty();
  }
  yield* dropQuestion(question);
  const questions = Arr.filter(exam.questions, (id) => id !== question._id);
  yield* (yield* DatabaseWriter)
    .table(examsTable)
    .patch(exam._id, { questions })
    .pipe(Effect.orDie);
  return { questions };
});
