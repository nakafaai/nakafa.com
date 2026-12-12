import { FunctionImpl } from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import tenantCohortMembersTable from "@repo/backend/confect/_generated/tables/tenantCohortMembers";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import { CLASS_LIMIT } from "@repo/backend/confect/classroom/class";
import { Period } from "@repo/backend/confect/tenancy/access";
import { activeHomeroomOf } from "@repo/backend/confect/tenancy/authority";
import { COHORT_LIMIT } from "@repo/backend/confect/tenancy/cohort";
import spec from "@repo/backend/confect/tenancy/cohorts.spec";
import { cohortHold } from "@repo/backend/confect/tenancy/write/holds";
import { Array as Arr, Effect, Option } from "effect";

/** The most placements one cohort's count reads, past any class group a school forms. */
const COHORT_COUNT_LIMIT = 300;

/**
 * What a settings table shows of each cohort of one period: its homeroom teacher, how many
 * students and classes it holds, archived classes included, and what keeps it from being deleted
 * (`cohortHold`, the same rule its delete applies), so its menu offers Delete only for a cohort the
 * server deletes. A count reads its rows, so this read costs each cohort its placements and its
 * classes. Only the settings tables ask for it, one query for the whole table.
 */
export const overview = FunctionImpl.make(
  spec,
  "overview",
  Effect.fn("tenancy.cohorts.overview")(function* () {
    const period = yield* Period;
    const reader = yield* DatabaseReader;
    const cohorts = yield* reader
      .table(tenantCohortsTable)
      .index("by_periodId_and_grade_and_nameKey", (query) =>
        query.eq("periodId", period._id)
      )
      .take(COHORT_LIMIT)
      .pipe(Effect.orDie);

    return yield* Effect.forEach(
      cohorts,
      (cohort) =>
        Effect.gen(function* () {
          const placed = yield* reader
            .table(tenantCohortMembersTable)
            .index("by_cohortId_and_personId", (query) =>
              query.eq("cohortId", cohort._id)
            )
            .take(COHORT_COUNT_LIMIT)
            .pipe(Effect.orDie);
          const classes = yield* reader
            .table(classesTable)
            .index("by_cohortId_and_status_and_nameKey", (query) =>
              query.eq("cohortId", cohort._id)
            )
            .take(CLASS_LIMIT)
            .pipe(Effect.orDie);
          const hold = yield* cohortHold(cohort);
          const assignment = yield* activeHomeroomOf(cohort._id);
          const homeroom = Option.isSome(assignment)
            ? yield* reader
                .table(tenantPeopleTable)
                .get(assignment.value.personId)
                .pipe(Effect.orDie)
            : null;

          return {
            classes: Arr.length(classes),
            hold: Option.getOrNull(hold),
            homeroom: homeroom === null ? null : homeroom.name,
            id: cohort._id,
            name: cohort.name,
            students: Arr.length(placed),
          };
        }),
      { concurrency: "unbounded" }
    );
  })
);
