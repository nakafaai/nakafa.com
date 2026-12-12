import type { GenericId } from "@confect/core";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import reportCardsTable from "@repo/backend/confect/_generated/tables/reportCards";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import { reportAuthority } from "@repo/backend/confect/records/authority";
import spec from "@repo/backend/confect/records/prints.spec";
import type { PrintableReport } from "@repo/backend/confect/records/report";
import { personActor } from "@repo/backend/confect/tenancy/actor";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { Clock, Effect, Layer, Struct } from "effect";

/** The approved report a print names. Only an approval schedules a print, so another state is a defect. */
const approvedReport = Effect.fn("records.prints.approved")(function* (
  reportId: GenericId.GenericId<"reportCards">
) {
  const report = yield* (yield* DatabaseReader)
    .table(reportCardsTable)
    .get(reportId)
    .pipe(Effect.orDie);
  if (
    report.state !== "approved" ||
    report.hash === undefined ||
    report.subjects === undefined ||
    report.approvedAt === undefined ||
    report.approvedBy === undefined
  ) {
    return yield* Effect.die("A print names a report that is not approved.");
  }
  return {
    ...report,
    approvedAt: report.approvedAt,
    approvedBy: report.approvedBy,
    hash: report.hash,
    subjects: report.subjects,
  };
});

/**
 * The printable copy of an approved report: the names of its school, period, cohort,
 * and student, the copy of its grades and note, and the public check's address of its
 * hash, in the language of the cohort's unit.
 */
const printable = FunctionImpl.make(
  spec,
  "printable",
  Effect.fn("records.prints.printable")(function* ({ reportId }) {
    const report = yield* approvedReport(reportId);
    const reader = yield* DatabaseReader;
    const cohort = yield* reader
      .table(tenantCohortsTable)
      .get(report.cohortId)
      .pipe(Effect.orDie);
    const [tenant, period, unit, person] = yield* Effect.all([
      reader.table(tenantsTable).get(report.tenantId).pipe(Effect.orDie),
      reader.table(tenantPeriodsTable).get(report.periodId).pipe(Effect.orDie),
      reader.table(tenantUnitsTable).get(cohort.unitId).pipe(Effect.orDie),
      reader.table(tenantPeopleTable).get(report.personId).pipe(Effect.orDie),
    ]);
    const locale = unit.contentLanguage;
    const copy: typeof PrintableReport.Type = {
      approvedAt: report.approvedAt,
      cohort: cohort.name,
      hash: report.hash,
      locale,
      note: report.note,
      period: period.name,
      school: tenant.name,
      student: person.name,
      subjects: report.subjects,
      verifyUrl: new URL(`/${locale}/verify/${report.hash}`, SITE_ORIGIN).href,
    };
    return copy;
  })
);

/**
 * Locks an approved report with its stored PDF, and journals the lock with the report's
 * hash, as the principal who approved it (ADR 0033, Journal changes).
 */
const lock = FunctionImpl.make(
  spec,
  "lock",
  Effect.fn("records.prints.lock")(function* ({ fileId, reportId }) {
    const report = yield* approvedReport(reportId);
    const now = yield* Clock.currentTimeMillis;
    yield* (yield* DatabaseWriter)
      .table(reportCardsTable)
      .replace(reportId, {
        ...Struct.omit(report, ["_creationTime", "_id"]),
        lockedAt: now,
        fileId,
        state: "locked",
        updatedAt: now,
      })
      .pipe(Effect.orDie);
    const locked = yield* (yield* DatabaseReader)
      .table(reportCardsTable)
      .get(reportId)
      .pipe(Effect.orDie);
    const approver = yield* (yield* DatabaseReader)
      .table(tenantPeopleTable)
      .get(report.approvedBy)
      .pipe(Effect.orDie);
    yield* reportAuthority.record(personActor(approver), locked, {
      hash: report.hash,
      type: "report.locked",
    });
    return null;
  })
);

/** The printable copy of approved reports and their lock. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(printable),
  Layer.provide(lock),
  GroupImpl.finalize
);
