import { Id } from "@repo/backend/confect/_generated/id";
import { DatabaseWriter } from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import classGradesTable from "@repo/backend/confect/_generated/tables/classGrades";
import examSittingsTable from "@repo/backend/confect/_generated/tables/examSittings";
import graduationLettersTable from "@repo/backend/confect/_generated/tables/graduationLetters";
import graduationsTable from "@repo/backend/confect/_generated/tables/graduations";
import insightDraftsTable from "@repo/backend/confect/_generated/tables/insightDrafts";
import insightMasteryTable from "@repo/backend/confect/_generated/tables/insightMastery";
import insightNarrativesTable from "@repo/backend/confect/_generated/tables/insightNarratives";
import reportCardsTable from "@repo/backend/confect/_generated/tables/reportCards";
import tenantAssignmentsTable from "@repo/backend/confect/_generated/tables/tenantAssignments";
import tenantCohortMembersTable from "@repo/backend/confect/_generated/tables/tenantCohortMembers";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import type { tenancyFixture } from "@repo/backend/test/tenancy";
import { Array as Arr, Effect, Schema } from "effect";

type Fixture = Effect.Success<typeof tenancyFixture>;

/** IDs of rows that no hold opens: the store checks only the table an ID names. */
const examId = Schema.decodeUnknownSync(Id("exams"))("1exams");
const classId = Schema.decodeUnknownSync(Id("classes"))("1classes");
const cohortId = Schema.decodeUnknownSync(Id("tenantCohorts"))(
  "1tenantCohorts"
);
const graduationId = Schema.decodeUnknownSync(Id("graduations"))(
  "1graduations"
);
const schemeId = Schema.decodeUnknownSync(Id("gradingSchemes"))(
  "1gradingSchemes"
);

/** One period of the SMP unit and its cohorts, written straight to the store. */
const term = (
  fixture: Fixture,
  status: "planned" | "archived",
  names: readonly string[]
) =>
  fixture.run(
    Effect.gen(function* () {
      const writer = yield* DatabaseWriter;
      const periodId = yield* writer.table(tenantPeriodsTable).insert({
        end: "2026-12-19",
        name: `Periode ${status}`,
        start: "2026-07-13",
        status,
        tenantId: fixture.tenants.nf,
        unitId: fixture.units.smp,
      });
      const cohorts = yield* Effect.forEach(names, (name) =>
        writer.table(tenantCohortsTable).insert({
          grade: 7,
          name,
          nameKey: name.toLowerCase(),
          periodId,
          status: "active",
          tenantId: fixture.tenants.nf,
          unitId: fixture.units.smp,
        })
      );
      return { cohorts, periodId };
    }).pipe(Effect.orDie)
  );

/**
 * Eight cohorts of one period, each pointed at by one kind of record, in this order: a placed student, an active
 * homeroom teacher, a removed one, a class, a sitting, a report card, a letter, and nothing.
 */
export const heldCohorts = Effect.fn("test.holds.cohorts")(function* (
  fixture: Fixture
) {
  const names = ["7A", "7B", "7C", "7D", "7E", "7F", "7G", "7H"];
  const { cohorts, periodId } = yield* term(fixture, "planned", names);
  const [members, homeroom, removed, classes, sittings, reports, letters] =
    cohorts;
  const tenantId = fixture.tenants.nf;
  const unitId = fixture.units.smp;
  const personId = fixture.people.student.personId;
  yield* fixture.run(
    Effect.gen(function* () {
      const writer = yield* DatabaseWriter;
      yield* writer
        .table(tenantCohortMembersTable)
        .insert({ cohortId: members, periodId, personId, tenantId });
      yield* writer.table(tenantAssignmentsTable).insert({
        cohortId: homeroom,
        kind: "homeroom",
        periodId,
        personId: fixture.people.teacher.personId,
        tenantId,
      });
      const gone = yield* writer.table(tenantPeopleTable).insert({
        account: { state: "unclaimed" },
        kind: "member",
        name: "Guru Lama",
        status: "removed",
        tenantId,
      });
      yield* writer.table(tenantAssignmentsTable).insert({
        cohortId: removed,
        kind: "homeroom",
        periodId,
        personId: gone,
        tenantId,
      });
      yield* writer.table(classesTable).insert({
        cohortId: classes,
        createdAt: 0,
        name: "IPA 7D",
        nameKey: "ipa 7d",
        periodId,
        slug: "ipa-7d",
        status: "archived",
        subjectKey: "",
        tenantId,
        unitId,
        updatedAt: 0,
      });
      yield* writer.table(examSittingsTable).insert({
        closesAt: 2,
        cohortId: sittings,
        examId,
        jobs: [],
        opensAt: 1,
        room: "Ruang 1",
        state: "closed",
        tenantId,
        tokenHash: "hash",
        tokenIssuedAt: 0,
        tokenSealed: new ArrayBuffer(1),
        unitId,
      });
      yield* writer.table(reportCardsTable).insert({
        cohortId: reports,
        createdAt: 0,
        note: "",
        periodId,
        personId,
        state: "draft",
        tenantId,
        updatedAt: 0,
      });
      yield* writer.table(graduationLettersTable).insert({
        average: 80,
        cohortId: letters,
        graduationId,
        hash: "hash",
        issuedAt: 0,
        issuedBy: personId,
        number: "1",
        periodId,
        personId,
        state: "issued",
        subjects: [],
        tenantId,
        unitId,
      });
    }).pipe(Effect.orDie)
  );
  return cohorts;
});

/**
 * Eight archived periods, each pointed at by one kind of record, in this order: a cohort, a class, a grade, a
 * graduation, a standing, a narrative, a draft, and nothing.
 */
export const heldPeriods = Effect.fn("test.holds.periods")(function* (
  fixture: Fixture
) {
  const periods = yield* Effect.forEach(Arr.range(1, 8), () =>
    Effect.map(term(fixture, "archived", []), (period) => period.periodId)
  );
  const [cohorts, classes, grades, graduations, standing, narrative, draft] =
    periods;
  const tenantId = fixture.tenants.nf;
  const unitId = fixture.units.smp;
  const personId = fixture.people.student.personId;
  const authorId = fixture.people.teacher.personId;
  yield* fixture.run(
    Effect.gen(function* () {
      const writer = yield* DatabaseWriter;
      yield* writer.table(tenantCohortsTable).insert({
        grade: 7,
        name: "7A",
        nameKey: "7a",
        periodId: cohorts,
        status: "archived",
        tenantId,
        unitId,
      });
      yield* writer.table(classesTable).insert({
        cohortId,
        createdAt: 0,
        name: "IPA 7A",
        nameKey: "ipa 7a",
        periodId: classes,
        slug: "ipa-7a",
        status: "archived",
        subjectKey: "",
        tenantId,
        unitId,
        updatedAt: 0,
      });
      yield* writer.table(classGradesTable).insert({
        classId,
        createdAt: 0,
        periodId: grades,
        personId,
        schemeId,
        state: "draft",
        tenantId,
        updatedAt: 0,
        value: 80,
      });
      yield* writer.table(graduationsTable).insert({
        createdAt: 0,
        date: "2026-06-01",
        decidedBy: personId,
        decision: "1/2026",
        head: "Kepala",
        issued: 0,
        periodId: graduations,
        place: "Bandung",
        tenantId,
        unitId,
        updatedAt: 0,
      });
      yield* writer.table(insightMasteryTable).insert({
        competency: "Bilangan",
        earned: 1,
        observations: 1,
        periodId: standing,
        personId,
        possible: 1,
        rating: 1,
        tenantId,
        updatedAt: 0,
      });
      yield* writer.table(insightNarrativesTable).insert({
        authorId,
        classId,
        periodId: narrative,
        personId,
        sealedText: new ArrayBuffer(1),
        tenantId,
        updatedAt: 0,
      });
      yield* writer.table(insightDraftsTable).insert({
        askedBy: authorId,
        classId,
        periodId: draft,
        personId,
        tenantId,
        updatedAt: 0,
      });
    }).pipe(Effect.orDie)
  );
  return periods;
});
