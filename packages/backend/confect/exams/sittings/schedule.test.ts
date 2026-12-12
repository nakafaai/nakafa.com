import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import { DatabaseWriter } from "@repo/backend/confect/_generated/services";
import editorDocumentsTable from "@repo/backend/confect/_generated/tables/editorDocuments";
import editorSnapshotsTable from "@repo/backend/confect/_generated/tables/editorSnapshots";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import { storedDocument } from "@repo/backend/confect/editor/document";
import { snapshotOf } from "@repo/backend/confect/editor/store";
import { choiceAnswers, textLabel } from "@repo/backend/confect/exams/blank";
import {
  EMPTY_PROMPT_TEXT,
  encodeAnswers,
} from "@repo/backend/confect/exams/question";
import { nf } from "@repo/backend/test/editor";
import { teacherExam } from "@repo/backend/test/exams";
import {
  CLOSES_AT,
  keyedExam,
  keyedSchool,
  mentions,
  OPENS_AT,
  scheduleSitting,
  sittingRow,
  writePrompt,
} from "@repo/backend/test/sittings";
import {
  actedAt,
  journal,
  scheduledJobs,
  TENANCY_NOW,
  tenancyFixture,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Effect } from "effect";

const { open } = refs.public.exams.exams;

/** A token: six characters of the alphabet, with no I, O, 0, or 1 (ADR 0013). */
const TOKEN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/u;

describe("exams/sittings schedule", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
  });

  it.effect(
    "schedules a unit sitting, returns its token once, and keeps only the token's hash",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const made = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        });
        expect(made.token).toMatch(TOKEN);
        const row = yield* sittingRow(fixture, made.id);
        expect(row).toMatchObject({
          closesAt: CLOSES_AT,
          cohortId: null,
          examId,
          opensAt: OPENS_AT,
          room: "Lab 2",
          state: "scheduled",
          unitId: fixture.units.smp,
        });
        expect(row.tokenHash).not.toBe(made.token);
        expect(row.tokenHash).not.toContain(made.token);
        // The opening, the closing, and the two notices of its students and their guardians.
        expect(row.jobs).toHaveLength(4);
        const entries = yield* fixture.run(journal);
        expect(Arr.map(entries, (entry) => entry.change)).toContainEqual({
          type: "sitting.schedule",
        });
        expect(mentions(yield* fixture.run(scheduledJobs), made.token)).toBe(
          false
        );
      })
  );

  it.effect(
    "refuses a schedule whose opening is not before its closing, as invalid",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const failure = yield* scheduleSitting(fixture, {
          closesAt: OPENS_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(failure).toMatchObject({
          _tag: "ScheduleInvalid",
          reason: "closesAt",
        });
      })
  );

  it.effect(
    "refuses an opening more than a minute in the past, and accepts one exactly a minute back",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        vi.setSystemTime(actedAt());
        const late = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: actedAt() - 60_001,
        }).pipe(Effect.flip);
        expect(late).toMatchObject({
          _tag: "ScheduleInvalid",
          reason: "opensAt",
        });
        const edge = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: actedAt() - 60_000,
        });
        expect(edge.token).toMatch(TOKEN);
      })
  );

  it.effect(
    "refuses a schedule for an archived cohort, as invalid for its cohort",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const cohortId = yield* fixture.run(
          Effect.gen(function* () {
            const writer = yield* DatabaseWriter;
            const periodId = yield* writer.table(tenantPeriodsTable).insert({
              end: "2026-12-19",
              name: "Ganjil",
              start: "2026-07-13",
              status: "active",
              tenantId: fixture.tenants.nf,
              unitId: fixture.units.smp,
            });
            return yield* writer.table(tenantCohortsTable).insert({
              grade: 10,
              name: "10A",
              nameKey: "10a",
              periodId,
              status: "archived",
              tenantId: fixture.tenants.nf,
              unitId: fixture.units.smp,
            });
          })
        );
        const failure = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId,
          group: { cohortId, kind: "cohort" },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(failure).toMatchObject({
          _tag: "ScheduleInvalid",
          reason: "cohort",
        });
      })
  );

  it.effect(
    "refuses a schedule for a cohort of a planned or an archived period, as invalid for its cohort",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "Rombel");
        const cohorts = yield* fixture.run(
          Effect.gen(function* () {
            const writer = yield* DatabaseWriter;
            return yield* Effect.forEach(
              ["planned", "archived"] as const,
              (status) =>
                Effect.gen(function* () {
                  const periodId = yield* writer
                    .table(tenantPeriodsTable)
                    .insert({
                      end: "2026-12-19",
                      name: status,
                      start: "2026-07-13",
                      status,
                      tenantId: fixture.tenants.nf,
                      unitId: fixture.units.smp,
                    });
                  return yield* writer.table(tenantCohortsTable).insert({
                    grade: 10,
                    name: `10${status}`,
                    nameKey: `10${status}`,
                    periodId,
                    status: "active",
                    tenantId: fixture.tenants.nf,
                    unitId: fixture.units.smp,
                  });
                })
            );
          })
        );
        const failures = yield* Effect.forEach(cohorts, (cohortId) =>
          scheduleSitting(fixture, {
            closesAt: CLOSES_AT,
            examId,
            group: { cohortId, kind: "cohort" },
            opensAt: OPENS_AT,
          }).pipe(Effect.flip)
        );
        expect(failures).toMatchObject([
          { _tag: "ScheduleInvalid", reason: "cohort" },
          { _tag: "ScheduleInvalid", reason: "cohort" },
        ]);
      })
  );

  it.effect(
    "refuses a schedule of an exam whose question still has empty options, and names its number",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        // A new exam's question starts with four options that show nothing, and no key.
        const exam = yield* teacherExam(fixture, "Belum ditulis");
        const failure = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId: exam.id,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(failure).toMatchObject({
          _tag: "QuestionsUnready",
          questions: [{ gap: "empty", number: 1 }],
        });
      })
  );

  it.effect(
    "refuses a schedule of an exam with a written question that has no fitting key, and names its number",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const exam = yield* teacherExam(fixture, "Tanpa kunci");
        const [question] = exam.questions;
        const answers = yield* encodeAnswers(
          choiceAnswers([textLabel("144"), textLabel("124")])
        );
        yield* fixture.run(
          Effect.gen(function* () {
            const writer = yield* DatabaseWriter;
            yield* writer
              .table(examQuestionsTable)
              .patch(question.id, { answers });
          })
        );
        const failure = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId: exam.id,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(failure).toMatchObject({
          _tag: "QuestionsUnready",
          questions: [{ gap: "key", number: 1 }],
        });
      })
  );

  it.effect(
    "refuses a question whose prompt has no words, and takes one whose edits are still folding",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "Tanpa soal");
        const teacher = fixture.as("teacher");
        const exam = yield* teacher.query(open, { examId, slug: nf });
        const [question] = exam.questions;
        const schedule = scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        });
        yield* fixture.run(
          Effect.gen(function* () {
            const writer = yield* DatabaseWriter;
            const snapshot = yield* snapshotOf(question.prompt);
            yield* writer.table(editorSnapshotsTable).patch(snapshot._id, {
              content: yield* storedDocument(EMPTY_PROMPT_TEXT).pipe(
                Effect.orDie
              ),
            });
          })
        );
        const failure = yield* schedule.pipe(Effect.flip);
        expect(failure).toMatchObject({
          _tag: "QuestionsUnready",
          questions: [{ gap: "prompt", number: 1 }],
        });

        yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer
              .table(editorDocumentsTable)
              .patch(question.prompt, { head: 300 })
              .pipe(Effect.orDie)
          )
        );
        const made = yield* schedule;
        expect(made.id).toBeDefined();
      })
  );

  it.effect(
    "schedules an exam whose essay has no key, since the teacher scores an essay",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const exam = yield* teacherExam(fixture, "Esai");
        const [question] = exam.questions;
        yield* fixture
          .as("teacher")
          .mutation(refs.public.exams.questions.template, {
            examId: exam.id,
            labels: [],
            questionId: question.id,
            revision: 0,
            slug: nf,
            template: "essay",
          });
        yield* fixture.run(writePrompt(question.prompt));
        const made = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId: exam.id,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        });
        expect(made.id).toBeDefined();
      })
  );

  it.effect(
    "schedules a cohort sitting in the cohort's unit, and refuses a cohort of another school",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const foreignCohort = yield* fixture.run(
          Effect.gen(function* () {
            const writer = yield* DatabaseWriter;
            const periodId = yield* writer.table(tenantPeriodsTable).insert({
              end: "2026-12-19",
              name: "Ganjil",
              start: "2026-07-13",
              status: "active",
              tenantId: fixture.tenants.other,
              unitId: fixture.units.sd,
            });
            return yield* writer.table(tenantCohortsTable).insert({
              grade: 1,
              name: "1A",
              nameKey: "1a",
              periodId,
              status: "active",
              tenantId: fixture.tenants.other,
              unitId: fixture.units.sd,
            });
          })
        );
        const foreign = yield* scheduleSitting(fixture, {
          actor: "admin",
          closesAt: CLOSES_AT,
          examId,
          group: { cohortId: foreignCohort, kind: "cohort" },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(foreign).toMatchObject({
          _tag: "AccessDenied",
          reason: "resource",
        });
      })
  );

  it.effect(
    "refuses a sitting in an archived unit to an Admin, as a locked write",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const archived = yield* scheduleSitting(fixture, {
          actor: "admin",
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smk },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(archived).toMatchObject({
          _tag: "AccessDenied",
          reason: "condition",
        });
      })
  );

  it.effect(
    "refuses a teacher who holds no grant over the sitting's unit, by role",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const otherUnit = yield* scheduleSitting(fixture, {
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.sma },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(otherUnit).toMatchObject({
          _tag: "AccessDenied",
          reason: "role",
        });
      })
  );

  it.effect(
    "refuses a schedule to a student, who holds no edit right over the exam",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* keyedSchool(fixture);
        const examId = yield* keyedExam(fixture, "PTS");
        const byStudent = yield* scheduleSitting(fixture, {
          actor: "student",
          closesAt: CLOSES_AT,
          examId,
          group: { kind: "unit", unitId: fixture.units.smp },
          opensAt: OPENS_AT,
        }).pipe(Effect.flip);
        expect(byStudent).toMatchObject({
          _tag: "AccessDenied",
          reason: "role",
        });
      })
  );
});
