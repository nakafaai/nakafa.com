import type {
  TenantCohortsDoc,
  TenantPeriodsDoc,
} from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import type { TenantActor } from "@repo/backend/confect/journal/schema";
import { cohortAuthority } from "@repo/backend/confect/tenancy/authority";
import {
  COHORT_LIMIT,
  cohortNameKey,
} from "@repo/backend/confect/tenancy/cohort";
import {
  CohortGradeOutsideLevel,
  CohortLimit,
  CohortNameTaken,
} from "@repo/backend/confect/tenancy/errors";
import { gradesOf } from "@repo/backend/confect/tenancy/grades";
import { Array as Arr, Effect, Option } from "effect";

/** The period that new cohorts join, as the writes read it. */
type CohortPeriod = Pick<TenantPeriodsDoc, "_id" | "tenantId" | "unitId">;

/** A cohort to create, by the name and grade its creator gives it. */
type NewCohort = Pick<TenantCohortsDoc, "grade" | "name">;

/**
 * Refuses a grade that the level of the cohort's unit does not teach (`gradesOf`), so a cohort an Admin adds or edits
 * holds one of the grades its dialog offers. It reads the unit once.
 */
export const gradeTaught = Effect.fn("tenancy.write.cohort.gradeTaught")(
  function* (unitId: TenantPeriodsDoc["unitId"], grade: number) {
    const unit = yield* (yield* DatabaseReader)
      .table(tenantUnitsTable)
      .get(unitId)
      .pipe(Effect.orDie);
    if (!Arr.contains(gradesOf(unit.level), grade)) {
      return yield* new CohortGradeOutsideLevel();
    }
  }
);

/**
 * Checks that a new cohort fits a period: no cohort of the period has its name, compared without regard to case, and
 * the period still has room for it under COHORT_LIMIT. It reads only.
 */
export const checkCohort = Effect.fn("tenancy.write.cohort.check")(function* (
  period: Pick<TenantPeriodsDoc, "_id">,
  cohort: NewCohort
) {
  const reader = yield* DatabaseReader;
  const taken = yield* reader
    .table(tenantCohortsTable)
    .index("by_periodId_and_nameKey", (query) =>
      query.eq("periodId", period._id).eq("nameKey", cohortNameKey(cohort.name))
    )
    .first()
    .pipe(Effect.orDie);
  if (Option.isSome(taken)) {
    return yield* new CohortNameTaken();
  }
  const existing = yield* reader
    .table(tenantCohortsTable)
    .index("by_periodId_and_grade_and_nameKey", (query) =>
      query.eq("periodId", period._id)
    )
    .take(COHORT_LIMIT)
    .pipe(Effect.orDie);
  if (existing.length >= COHORT_LIMIT) {
    return yield* new CohortLimit();
  }
});

/**
 * Inserts one active cohort in a period and journals its creation. Returns the cohort
 * it created. Call `checkCohort` first.
 */
export const insertCohort = Effect.fn("tenancy.write.cohort.insert")(function* (
  actor: typeof TenantActor.Type,
  period: CohortPeriod,
  cohort: NewCohort
) {
  const reader = yield* DatabaseReader;
  const cohortId = yield* (yield* DatabaseWriter)
    .table(tenantCohortsTable)
    .insert({
      grade: cohort.grade,
      name: cohort.name,
      nameKey: cohortNameKey(cohort.name),
      periodId: period._id,
      status: "active",
      tenantId: period.tenantId,
      unitId: period.unitId,
    })
    .pipe(Effect.orDie);
  const row = yield* reader
    .table(tenantCohortsTable)
    .get(cohortId)
    .pipe(Effect.orDie);
  yield* cohortAuthority.record(actor, row, { type: "cohort.created" });
  return row;
});
