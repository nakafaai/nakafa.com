import type { ContentLanguage } from "@nakafa/aksara-contracts/locale";
import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import learningPreferencesTable from "@repo/backend/confect/_generated/tables/learningPreferences";
import {
  toTryoutRuntimeError,
  tryoutRuntimeError,
} from "@repo/backend/confect/tryouts/runtime/error";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import { Array as Arr, Effect, Option } from "effect";

/** The exam a working language belongs to: its country and exam keys, as an attempt keeps them. */
type Exam = Pick<Docs["tryoutAttempts"], "countryKey" | "examKey">;

/** Whether one remembered entry names the exam. */
const isExam = (exam: Exam) => (entry: Exam) =>
  entry.countryKey === exam.countryKey && entry.examKey === exam.examKey;

/** Reads the learner's preference row, none before their first choice of anything. */
const readPreference = Effect.fn("tryouts.language.readPreference")(function* (
  userId: Id<"users">
) {
  return yield* (yield* DatabaseReader)
    .table(learningPreferencesTable)
    .get("by_userId", userId)
    .pipe(
      Effect.asSome,
      Effect.catchTag("GetByIndexFailure", () => Effect.succeedNone),
      Effect.mapError(toTryoutRuntimeError)
    );
});

/**
 * Reads the language the learner last chose for an exam's questions, its working language, none before
 * their first choice in that exam.
 */
export const readWorkingLanguage = Effect.fn("tryouts.language.readWorking")(
  function* (userId: Id<"users">, exam: Exam) {
    const preference = yield* readPreference(userId);
    const preferred = Option.flatMap(preference, ({ questionLanguages }) =>
      Arr.findFirst(questionLanguages ?? [], isExam(exam))
    );
    return Option.map(preferred, ({ language }) => language);
  }
);

/**
 * Remembers an explicit choice of question language as the learner's working language for the exam,
 * so the next section of the exam, in any subject, opens on it. A choice that changes nothing writes
 * nothing, since every reader of the row runs again on a write.
 */
export const rememberWorkingLanguage = Effect.fn(
  "tryouts.language.rememberWorking"
)(function* (input: {
  readonly exam: Exam;
  readonly language: ContentLanguage;
  readonly now: number;
  readonly userId: Id<"users">;
}) {
  const writer = yield* DatabaseWriter;
  const entry = {
    countryKey: input.exam.countryKey,
    examKey: input.exam.examKey,
    language: input.language,
  };
  const preference = yield* readPreference(input.userId);
  if (Option.isNone(preference)) {
    yield* writer
      .table(learningPreferencesTable)
      .insert({
        questionLanguages: [entry],
        updatedAt: input.now,
        userId: input.userId,
      })
      .pipe(Effect.mapError(toTryoutRuntimeError));
    return;
  }
  const remembered = preference.value.questionLanguages ?? [];
  const current = Arr.findFirst(remembered, isExam(input.exam));
  if (Option.isSome(current) && current.value.language === input.language) {
    return;
  }
  yield* writer
    .table(learningPreferencesTable)
    .patch(preference.value._id, {
      questionLanguages: [
        ...Arr.filter(remembered, (other) => !isExam(input.exam)(other)),
        entry,
      ],
      updatedAt: input.now,
    })
    .pipe(Effect.mapError(toTryoutRuntimeError));
});

/** Fails unless the section's questions are written in the language. */
const requireSectionLanguage = Effect.fn("tryouts.language.requireSection")(
  function* (languages: readonly ContentLanguage[], language: ContentLanguage) {
    if (!Arr.contains(languages, language)) {
      return yield* tryoutRuntimeError(
        "TRYOUT_QUESTION_LANGUAGE_UNAVAILABLE",
        `The section's questions are not written in ${language}.`
      );
    }
  }
);

/**
 * Decides the language a section starts in. A language the learner confirmed on the section page is
 * the choice, remembered as their working language for the exam. Without one, as when a set's own page
 * starts its entry section, the section opens on the working language when its questions are written
 * in it, else on its first language.
 */
export const chooseStartLanguage = Effect.fn("tryouts.language.chooseStart")(
  function* (input: {
    readonly attempt: Pick<
      Docs["tryoutAttempts"],
      "countryKey" | "examKey" | "userId"
    >;
    readonly chosen: ContentLanguage | undefined;
    readonly languages: readonly [ContentLanguage, ...ContentLanguage[]];
    readonly now: number;
  }) {
    const { attempt, chosen, languages } = input;
    if (chosen !== undefined) {
      yield* requireSectionLanguage(languages, chosen);
      yield* rememberWorkingLanguage({
        exam: attempt,
        language: chosen,
        now: input.now,
        userId: attempt.userId,
      });
      return chosen;
    }
    const working = yield* readWorkingLanguage(attempt.userId, attempt);
    return working.pipe(
      Option.filter((language) => Arr.contains(languages, language)),
      Option.getOrElse(() => Arr.headNonEmpty(languages))
    );
  }
);
