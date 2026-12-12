import { afterEach, beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import editorSnapshotsTable from "@repo/backend/confect/_generated/tables/editorSnapshots";
import examAttemptsTable from "@repo/backend/confect/_generated/tables/examAttempts";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import examSittingsTable from "@repo/backend/confect/_generated/tables/examSittings";
import examsTable from "@repo/backend/confect/_generated/tables/exams";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { answersFit } from "@repo/backend/confect/exams/fits";
import { keyMissing, questionView } from "@repo/backend/confect/exams/question";
import { Email } from "@repo/backend/confect/tenancy/schema";
import { nf } from "@repo/backend/test/editor";
import { archiveUnit, examRows } from "@repo/backend/test/exams";
import { keyedSchool, sittingRow } from "@repo/backend/test/sittings";
import {
  actedAt,
  defectOf,
  slugOf,
  TENANCY_NOW,
  tenancyFixture,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Effect, Exit, Option, Schema } from "effect";

const seed = refs.internal.exams.seed.sitting;
const { mine } = refs.public.exams.sittings;

/** An address in the test's own format, decoded as the seed takes it. */
const addressOf = Schema.decodeSync(Email);

describe("exams seed sitting", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
    vi.stubEnv("ACCEPTANCE_SEED", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.effect(
    "refuses the seed outside the acceptance runtime, and writes no exam",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const before = yield* fixture.run(examRows);
        vi.stubEnv("ACCEPTANCE_SEED", "false");
        const refusal = yield* fixture.internal
          .mutation(seed, {
            email: addressOf("student@acceptance.example.test"),
            slug: nf,
          })
          .pipe(Effect.flip);
        expect(refusal).toMatchObject({
          _tag: "SeedRefused",
          code: "SEED_REFUSED",
        });
        expect(yield* fixture.run(examRows)).toHaveLength(before.length);
      })
  );

  it.effect(
    "gives the learner a student grant in the first active unit, and opens a sitting of two keyed questions",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.student.userId)
              .pipe(Effect.orDie)
          )
        );
        const made = yield* fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          slug: nf,
        });
        const sitting = yield* sittingRow(fixture, made.sittingId);
        expect(sitting).toMatchObject({ cohortId: null, state: "open" });
        expect([
          fixture.units.sd,
          fixture.units.sma,
          fixture.units.smp,
        ]).toContain(sitting.unitId);
        expect(sitting.closesAt - sitting.opensAt).toBe(60 * 60 * 1000);
        const exam = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader.table(examsTable).get(made.examId).pipe(Effect.orDie)
          )
        );
        expect(exam).toMatchObject({ title: "Ujian Acceptance" });
        expect(made.title).toBe(exam.title);
        expect(exam.questions).toHaveLength(2);
        const listed = yield* fixture.as("student").query(mine, { slug: nf });
        expect(Arr.map(listed, (row) => row.id)).toContain(made.sittingId);
      })
  );

  it.effect(
    "adds an essay worth four points with no key after the two choices when the seed asks for one",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.student.userId)
              .pipe(Effect.orDie)
          )
        );
        const made = yield* fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          essay: true,
          slug: nf,
        });
        const questions = yield* fixture.run(
          Effect.gen(function* () {
            const reader = yield* DatabaseReader;
            const exam = yield* reader
              .table(examsTable)
              .get(made.examId)
              .pipe(Effect.orDie);
            return yield* Effect.forEach(exam.questions, (id) =>
              reader.table(examQuestionsTable).get(id).pipe(Effect.orDie)
            );
          })
        );
        expect(
          Arr.map(questions, (question) => [question.template, question.points])
        ).toEqual([
          ["choice", 1],
          ["choice", 1],
          ["essay", 4],
        ]);
        expect(questions[2]?.key).toBeNull();
      })
  );

  it.effect(
    "ends the exam with the prose question when the seed asks for it, its prompt holding every block and mark",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.student.userId)
              .pipe(Effect.orDie)
          )
        );
        const made = yield* fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          essay: true,
          prose: true,
          slug: nf,
        });
        const stored = yield* fixture.run(
          Effect.gen(function* () {
            const reader = yield* DatabaseReader;
            const exam = yield* reader
              .table(examsTable)
              .get(made.examId)
              .pipe(Effect.orDie);
            const questions = yield* Effect.forEach(exam.questions, (id) =>
              reader.table(examQuestionsTable).get(id).pipe(Effect.orDie)
            );
            const last = Option.getOrThrow(Arr.last(questions));
            const snapshot = yield* reader
              .table(editorSnapshotsTable)
              .get("by_documentId", last.prompt)
              .pipe(Effect.orDie);
            return {
              content: snapshot.content,
              templates: Arr.map(questions, (question) => question.template),
            };
          })
        );
        expect(stored.templates).toEqual([
          "choice",
          "choice",
          "essay",
          "choice",
        ]);
        // Every block and mark the prompt holds, by its name in the stored document.
        for (const name of [
          '"heading"',
          '"bold"',
          '"link"',
          '"code"',
          '"subscript"',
          '"superscript"',
          '"mathInline"',
          '"bulletList"',
          '"orderedList"',
          '"blockquote"',
          '"tableHeader"',
          '"tableCell"',
          '"mathBlock"',
        ]) {
          expect(stored.content).toContain(name);
        }
      })
  );

  it.effect(
    "adds a question of every other template with a key that fits it, then the essay, when the seed asks for templates",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.student.userId)
              .pipe(Effect.orDie)
          )
        );
        const made = yield* fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          slug: nf,
          templates: true,
        });
        const views = yield* fixture.run(
          Effect.gen(function* () {
            const reader = yield* DatabaseReader;
            const exam = yield* reader
              .table(examsTable)
              .get(made.examId)
              .pipe(Effect.orDie);
            return yield* Effect.forEach(exam.questions, (id) =>
              reader
                .table(examQuestionsTable)
                .get(id)
                .pipe(Effect.orDie, Effect.flatMap(questionView))
            );
          })
        );
        expect(Arr.map(views, (view) => view.template)).toEqual([
          "choice",
          "choice",
          "choices",
          "truefalse",
          "cause",
          "short",
          "numeric",
          "match",
          "table",
          "essay",
        ]);
        // Every question takes its template's answers, and every one but the essay holds a key that fits.
        expect(
          Arr.filter(views, (view) => !answersFit(view.template, view.answers))
        ).toEqual([]);
        expect(Arr.filter(views, (view) => keyMissing(view))).toEqual([]);
      })
  );

  it.effect(
    "seats a crowd of numbered students with attempts in progress, more than one dashboard page holds",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.student.userId)
              .pipe(Effect.orDie)
          )
        );
        const made = yield* fixture.internal.mutation(seed, {
          crowd: 101,
          email: addressOf(user.email),
          slug: nf,
        });
        const attempts = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(examAttemptsTable)
              .index("by_sittingId", (query) =>
                query.eq("sitting", made.sittingId)
              )
              .collect()
              .pipe(Effect.orDie)
          )
        );
        expect(attempts).toHaveLength(101);
        const last = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(tenantPeopleTable)
              .get(Option.getOrThrow(Arr.last(attempts)).person)
              .pipe(Effect.orDie)
          )
        );
        expect(last).toMatchObject({
          account: { state: "unclaimed" },
          name: "Seat 101",
        });
        expect(Arr.every(attempts, (row) => row.state === "inProgress")).toBe(
          true
        );
      })
  );

  it.effect(
    "opens an upcoming sitting of the same exam in a second room a day later, when the seed names one",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.student.userId)
              .pipe(Effect.orDie)
          )
        );
        vi.setSystemTime(actedAt());
        const made = yield* fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          slug: nf,
          upcoming: true,
        });
        const sittings = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(examSittingsTable)
              .index("by_examId_and_opensAt", (query) =>
                query.eq("examId", made.examId)
              )
              .collect()
              .pipe(Effect.orDie)
          )
        );
        expect(sittings).toMatchObject([
          { opensAt: actedAt(), room: "Lab 2" },
          { opensAt: actedAt() + 24 * 60 * 60 * 1000, room: "Lab 3" },
        ]);
      })
  );

  it.effect("refuses a school that no slug names", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const exit = yield* Effect.exit(
        fixture.internal.mutation(seed, {
          email: addressOf("nobody@example.test"),
          slug: slugOf("tidak-ada"),
        })
      );
      expect(Exit.isFailure(exit)).toBe(true);
      expect(defectOf(exit)).toContain("No school has this slug.");
    })
  );

  it.effect("refuses an address that no account holds", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const exit = yield* Effect.exit(
        fixture.internal.mutation(seed, {
          email: addressOf("tidak-ada@example.test"),
          slug: nf,
        })
      );
      expect(defectOf(exit)).toContain("No account holds this address.");
    })
  );

  it.effect(
    "refuses an address whose account has no person in the school",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* fixture.account("outsider", "outsider@example.test");
        const exit = yield* Effect.exit(
          fixture.internal.mutation(seed, {
            email: addressOf("outsider@example.test"),
            slug: nf,
          })
        );
        expect(defectOf(exit)).toContain(
          "This address is not a member of the school."
        );
      })
  );

  it.effect(
    "refuses an operator's account, which holds only visit grants",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const user = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(usersTable)
              .get(fixture.users.visitor.userId)
              .pipe(Effect.orDie)
          )
        );
        const exit = yield* Effect.exit(
          fixture.internal.mutation(seed, {
            email: addressOf(user.email),
            slug: nf,
          })
        );
        expect(defectOf(exit)).toContain(
          "Operators hold only temporary visit grants."
        );
      })
  );

  it.effect("refuses a school with no active unit", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const user = yield* fixture.run(
        Effect.flatMap(DatabaseReader, (reader) =>
          reader
            .table(usersTable)
            .get(fixture.users.student.userId)
            .pipe(Effect.orDie)
        )
      );
      yield* fixture.run(archiveUnit(fixture.units.sd));
      yield* fixture.run(archiveUnit(fixture.units.sma));
      yield* fixture.run(archiveUnit(fixture.units.smp));
      const exit = yield* Effect.exit(
        fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          slug: nf,
        })
      );
      expect(defectOf(exit)).toContain("The school has no active unit.");
    })
  );

  it.effect("refuses a school whose Owner has not signed in", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const user = yield* fixture.run(
        Effect.flatMap(DatabaseReader, (reader) =>
          reader
            .table(usersTable)
            .get(fixture.users.student.userId)
            .pipe(Effect.orDie)
        )
      );
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer
            .table(tenantPeopleTable)
            .patch(fixture.people.owner.personId, {
              account: { state: "unclaimed" },
            })
            .pipe(Effect.orDie)
        )
      );
      const exit = yield* Effect.exit(
        fixture.internal.mutation(seed, {
          email: addressOf(user.email),
          slug: nf,
        })
      );
      expect(defectOf(exit)).toContain("The school's Owner has not signed in.");
    })
  );
});
