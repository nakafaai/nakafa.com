import { FunctionImpl } from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tenantCohortMembersTable from "@repo/backend/confect/_generated/tables/tenantCohortMembers";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import { fileAddress } from "@repo/backend/confect/bucket/file";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import { Report } from "@repo/backend/confect/records/access";
import { reportAuthority } from "@repo/backend/confect/records/authority";
import {
  releasedSubjects,
  reportOf,
  reportView,
} from "@repo/backend/confect/records/card";
import type {
  ReportCohort,
  ReportDetail,
  ReportLine,
} from "@repo/backend/confect/records/report";
import { ReportAction } from "@repo/backend/confect/records/report";
import spec from "@repo/backend/confect/records/reports.spec";
import { Cohort } from "@repo/backend/confect/tenancy/access";
import { cohortAuthority } from "@repo/backend/confect/tenancy/authority";
import { listedPersonOf } from "@repo/backend/confect/tenancy/listed";
import { Array as Arr, Effect, Option, Struct } from "effect";

/** The most units, and the most class groups of one period, the report pages list. */
const UNIT_LIMIT = 20;
const COHORT_LIMIT = 100;

/**
 * The class groups whose report cards the viewer opens: each active class group of the
 * active period of each active unit, when the viewer may list its reports, as its
 * homeroom teacher, the principal, or the Admin. Ordered by unit, then by name.
 */
export const cohorts = FunctionImpl.make(
  spec,
  "cohorts",
  Effect.fn("records.reports.cohorts")(function* () {
    const { tenant } = yield* Member;
    const reader = yield* DatabaseReader;
    const units = yield* reader
      .table(tenantUnitsTable)
      .index("by_tenantId_and_status", (query) =>
        query.eq("tenantId", tenant._id).eq("status", "active")
      )
      .take(UNIT_LIMIT)
      .pipe(Effect.orDie);
    const perUnit = yield* Effect.forEach(units, (unit) =>
      Effect.gen(function* () {
        const active = yield* reader
          .table(tenantPeriodsTable)
          .index("by_unitId_and_status", (query) =>
            query.eq("unitId", unit._id).eq("status", "active")
          )
          .first()
          .pipe(Effect.orDie);
        if (Option.isNone(active)) {
          return [];
        }
        const rows = yield* reader
          .table(tenantCohortsTable)
          .index("by_periodId_and_nameKey", (query) =>
            query.eq("periodId", active.value._id)
          )
          .take(COHORT_LIMIT)
          .pipe(Effect.orDie);
        const open = yield* Effect.filter(
          Arr.filter(rows, (row) => row.status === "active"),
          (row) =>
            cohortAuthority.check("report.list", row).pipe(
              Effect.as(true),
              Effect.catchTag("AccessDenied", () => Effect.succeed(false))
            )
        );
        return Arr.map(open, (row): typeof ReportCohort.Type => ({
          id: row._id,
          name: row.name,
          period: active.value.name,
          unit: unit.name,
        }));
      })
    );
    return Arr.flatten(perUnit);
  })
);

/**
 * One page of a cohort's report list: each student placed in the cohort, in the order of
 * their placement, with their report card, or none before the homeroom teacher starts it,
 * and what the viewer may do with it.
 */
export const sheet = FunctionImpl.make(
  spec,
  "sheet",
  Effect.fn("records.reports.sheet")(function* ({ paginationOpts }) {
    const row = yield* Cohort;
    const reader = yield* DatabaseReader;
    const page = yield* reader
      .table(tenantCohortMembersTable)
      .index("by_cohortId_and_personId", (query) =>
        query.eq("cohortId", row._id)
      )
      .paginate(paginationOpts)
      .pipe(Effect.orDie);
    const writes = Arr.contains(
      yield* cohortAuthority.allowed(row),
      "report.write"
    );
    const lines = yield* Effect.forEach(
      page.page,
      (placement) =>
        Effect.gen(function* () {
          const [person, report] = yield* Effect.all([
            reader
              .table(tenantPeopleTable)
              .get(placement.personId)
              .pipe(Effect.orDie),
            reportOf(row._id, placement.personId),
          ]);
          const allowed = Option.isSome(report)
            ? yield* reportAuthority.allowed(report.value)
            : [];
          const line: typeof ReportLine.Type = {
            can: Arr.filter(ReportAction.literals, (action) =>
              action === "report.write" ? writes : Arr.contains(allowed, action)
            ),
            report: report.pipe(Option.map(reportView), Option.getOrNull),
            student: yield* listedPersonOf(person),
          };
          return line;
        }),
      { concurrency: "unbounded" }
    );
    return Struct.assign(page, { page: lines });
  })
);

/**
 * One report card with its subject lines: the student's released grades in the cohort
 * until the approval, and the copy taken at the approval after it. A locked report gives
 * the address of its PDF.
 */
export const get = FunctionImpl.make(
  spec,
  "get",
  Effect.fn("records.reports.get")(function* () {
    const report = yield* Report;
    const person = yield* (yield* DatabaseReader)
      .table(tenantPeopleTable)
      .get(report.personId)
      .pipe(Effect.orDie);
    const subjects =
      report.subjects === undefined
        ? yield* releasedSubjects(report)
        : report.subjects;
    // A locked report holds its file; the address is signed for the hour.
    const file =
      report.fileId === undefined
        ? null
        : Option.getOrNull(yield* fileAddress(report.fileId));
    const detail: typeof ReportDetail.Type = {
      ...reportView(report),
      file,
      student: { id: person._id, name: person.name },
      subjects,
    };
    return detail;
  })
);
