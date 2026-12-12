import type { GenericId } from "@confect/core";
import type { ClassesDoc } from "@repo/backend/confect/_generated/docs";
import { MiddlewareImpl } from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import { Authority } from "@repo/backend/confect/access/policy";
import { Class, ClassAccess } from "@repo/backend/confect/classroom/access";
import { classKind } from "@repo/backend/confect/classroom/kinds";
import { attendsUnit } from "@repo/backend/confect/classroom/student";
import {
  teacherAssignment,
  teachesUnit,
} from "@repo/backend/confect/classroom/teacher";
import type { Member } from "@repo/backend/confect/middleware/member.spec";
import {
  cohortLocked,
  placementOf,
} from "@repo/backend/confect/tenancy/authority";
import { Effect, Option } from "effect";

/** Reads the cohort a class names; a class always names one, so a missing one is a defect. */
const readCohort = Effect.fnUntraced(function* (
  cohortId: GenericId.GenericId<"tenantCohorts">
) {
  return yield* (yield* DatabaseReader)
    .table(tenantCohortsTable)
    .get(cohortId)
    .pipe(Effect.orDie);
});

/** Reads the period a class names; a missing one is a defect. */
const readPeriod = Effect.fnUntraced(function* (
  periodId: GenericId.GenericId<"tenantPeriods">
) {
  return yield* (yield* DatabaseReader)
    .table(tenantPeriodsTable)
    .get(periodId)
    .pipe(Effect.orDie);
});

/** Reads the unit a class names; a missing one is a defect. */
const readUnit = Effect.fnUntraced(function* (
  unitId: GenericId.GenericId<"tenantUnits">
) {
  return yield* (yield* DatabaseReader)
    .table(tenantUnitsTable)
    .get(unitId)
    .pipe(Effect.orDie);
});

/**
 * Where a class sits: it is locked once it, its cohort, its period, or its unit
 * is archived, and its unit's grants cover it. Grades of the class sit in the
 * same place.
 */
export const placeClass = (row: ClassesDoc) =>
  Effect.all({
    cohort: readCohort(row.cohortId),
    period: readPeriod(row.periodId),
    unit: readUnit(row.unitId),
  }).pipe(
    Effect.map(({ cohort, period, unit }) => ({
      locked: row.status === "archived" || cohortLocked(cohort, period, unit),
      units: [row.unitId],
    }))
  );

/**
 * Whether a Person is a student placed in the cohort of the class, in the class's
 * period. The placement counts only while the Person still holds a student grant
 * over the class's unit: revoking the grant ends the class at once.
 */
export const classMemberOf = (row: ClassesDoc, member: Member["Service"]) =>
  attendsUnit(member.grants, row.unitId)
    ? placementOf(row.periodId, member.person._id).pipe(
        Effect.map((placement) =>
          Option.exists(placement, (found) => found.cohortId === row.cohortId)
        )
      )
    : Effect.succeed(false);

/**
 * Whether a Person teaches the class. The assignment counts only while the Person
 * still holds a teacher grant over the class's unit: revoking the grant ends the
 * teaching at once.
 */
export const subjectTeacherOf = (row: ClassesDoc, member: Member["Service"]) =>
  teachesUnit(member.grants, row.unitId)
    ? teacherAssignment(row._id, member.person._id).pipe(
        Effect.map(Option.isSome)
      )
    : Effect.succeed(false);

/**
 * A class is locked once it, its cohort, its period, or its unit is archived,
 * and its unit's grants cover it. `classMember` holds for a student placed in its
 * cohort in its period who still holds a student grant over its unit, and
 * `subjectTeacher` for a Person assigned to teach it who still holds a teacher
 * grant over its unit. A revoked grant ends either relation at once.
 */
export const classAuthority = Authority.make(
  classKind,
  Authority.load(classKind),
  {
    place: placeClass,
    relations: {
      classMember: classMemberOf,
      subjectTeacher: subjectTeacherOf,
    },
    tenantOf: (row) => row.tenantId,
  }
);

/** Checks a class action on the class its access spec names, and provides the loaded class to the function. */
export const classAccess = MiddlewareImpl.make(
  ClassAccess,
  classAuthority.middleware(Class)
);
