import type { Interaction } from "@nakafa/aksara-contracts/assessment/interaction";
import type { InteractionKey } from "@nakafa/aksara-contracts/assessment/key";
import type { ExamQuestionsDoc } from "@repo/backend/confect/_generated/docs";
import { DatabaseWriter } from "@repo/backend/confect/_generated/services";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import { keyPartsFit } from "@repo/backend/confect/assessment/key";
import { ensureRowSize } from "@repo/backend/confect/editor/document";
import {
  AnswersDoNotFit,
  KeyDoesNotFit,
  RevisionStale,
} from "@repo/backend/confect/exams/errors";
import { answersFit } from "@repo/backend/confect/exams/fits";
import { encodeAnswers, encodeKey } from "@repo/backend/confect/exams/question";
import type { Array as Arr } from "effect";
import { Clock, Effect } from "effect";

/**
 * Saves the answers and the key of one question at the revision the editor saw. A
 * revision that is no longer current is refused as `RevisionStale` and writes nothing,
 * answers that the question's template does not take are refused as `AnswersDoNotFit`,
 * and a key that does not fit the answers is refused as `KeyDoesNotFit`. Otherwise both
 * are written as their JSON text, and the revision rises by one. The whole row must fit
 * one stored document, so a row that reaches the limit is refused as `DocumentTooLarge`
 * before the write.
 */
export const answerQuestion = Effect.fn("exams.question.answer")(function* (
  question: ExamQuestionsDoc,
  edit: {
    readonly answers: Arr.NonEmptyReadonlyArray<Interaction>;
    readonly key: Arr.NonEmptyReadonlyArray<InteractionKey> | null;
    readonly revision: number;
  }
) {
  if (question.revision !== edit.revision) {
    return yield* new RevisionStale({ current: question.revision });
  }
  if (!answersFit(question.template, edit.answers)) {
    return yield* new AnswersDoNotFit();
  }
  if (edit.key !== null && !keyPartsFit(edit.answers, edit.key)) {
    return yield* new KeyDoesNotFit();
  }
  const at = yield* Clock.currentTimeMillis;
  const answers = yield* encodeAnswers(edit.answers);
  const key = edit.key === null ? null : yield* encodeKey(edit.key);
  const revision = question.revision + 1;
  yield* ensureRowSize({ ...question, answers, key, revision, updatedAt: at });
  yield* (yield* DatabaseWriter)
    .table(examQuestionsTable)
    .patch(question._id, { answers, key, revision, updatedAt: at })
    .pipe(Effect.orDie);
});
