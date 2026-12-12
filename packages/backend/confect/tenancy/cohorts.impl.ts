import type { TenantCohortsDoc } from "@repo/backend/confect/_generated/docs";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import schoolLoginsTable from "@repo/backend/confect/_generated/tables/schoolLogins";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import { tenantAccess } from "@repo/backend/confect/access/authority";
import member from "@repo/backend/confect/middleware/member.impl";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import session from "@repo/backend/confect/middleware/session.impl";
import { Cohort, Period } from "@repo/backend/confect/tenancy/access";
import { personActor } from "@repo/backend/confect/tenancy/actor";
import {
  activeHomeroomOf,
  cohortAccess,
  cohortAuthority,
  periodAccess,
  unitAuthority,
} from "@repo/backend/confect/tenancy/authority";
import type { CohortStatus } from "@repo/backend/confect/tenancy/cohort";
import { COHORT_LIMIT, cohortView } from "@repo/backend/confect/tenancy/cohort";
import { edit } from "@repo/backend/confect/tenancy/cohorts.edit";
import { remove } from "@repo/backend/confect/tenancy/cohorts.remove";
import spec from "@repo/backend/confect/tenancy/cohorts.spec";
import { emailOf } from "@repo/backend/confect/tenancy/email";
import { cohortMembers } from "@repo/backend/confect/tenancy/members";
import { overview } from "@repo/backend/confect/tenancy/overview";
import { restoreCohort } from "@repo/backend/confect/tenancy/restore";
import {
  checkCohort,
  gradeTaught,
  insertCohort,
} from "@repo/backend/confect/tenancy/write/cohort";
import { Array as Arr, Effect, Layer, Option, Struct } from "effect";

/** The cohorts of one period by grade, then name, at most COHORT_LIMIT of them. */
const list = FunctionImpl.make(
  spec,
  "list",
  Effect.fn("tenancy.cohorts.list")(function* () {
    const period = yield* Period;
    const cohorts = yield* (yield* DatabaseReader)
      .table(tenantCohortsTable)
      .index("by_periodId_and_grade_and_nameKey", (query) =>
        query.eq("periodId", period._id)
      )
      .take(COHORT_LIMIT)
      .pipe(Effect.orDie);
    return Arr.map(cohorts, cohortView);
  })
);

/**
 * The homeroom teacher of one cohort as its readers see them, or null while the cohort has
 * none. A teacher who was removed holds no slot, so the readers find none for them.
 */
const homeroomTeacherOf = Effect.fnUntraced(function* (
  cohortId: TenantCohortsDoc["_id"]
) {
  const assignment = yield* activeHomeroomOf(cohortId);
  if (Option.isNone(assignment)) {
    return null;
  }
  const teacher = yield* (yield* DatabaseReader)
    .table(tenantPeopleTable)
    .get(assignment.value.personId)
    .pipe(Effect.orDie);
  return { id: teacher._id, name: teacher.name };
});

/** One cohort with its period, and the homeroom teacher it has now. */
const detail = FunctionImpl.make(
  spec,
  "get",
  Effect.fn("tenancy.cohorts.get")(function* () {
    const cohort = yield* Cohort;
    return Struct.assign(cohortView(cohort), {
      homeroom: yield* homeroomTeacherOf(cohort._id),
      periodId: cohort.periodId,
    });
  })
);

/**
 * The active period of one unit, which the unit's new cohorts join, or null while the unit
 * has none open. A unit holds at most one active period, so the lookup is one indexed read.
 */
const activePeriod = FunctionImpl.make(
  spec,
  "activePeriod",
  Effect.fn("tenancy.cohorts.activePeriod")(function* ({ unitId }) {
    yield* unitAuthority.authorize("period.view", unitId);
    const period = yield* (yield* DatabaseReader)
      .table(tenantPeriodsTable)
      .index("by_unitId_and_status", (query) =>
        query.eq("unitId", unitId).eq("status", "active")
      )
      .first()
      .pipe(Effect.orDie);
    return Option.match(period, {
      onNone: () => null,
      onSome: (found) => found._id,
    });
  })
);

/** The Persons placed in one cohort, a page at a time, with the name each list row shows. */
const members = FunctionImpl.make(
  spec,
  "members",
  Effect.fn("tenancy.cohorts.members")(function* ({ paginationOpts }) {
    const cohort = yield* Cohort;
    const placed = yield* cohortMembers(cohort._id, paginationOpts);
    const reader = yield* DatabaseReader;
    const page = yield* Effect.forEach(
      placed.page,
      (person) =>
        reader
          .table(schoolLoginsTable)
          .index("by_personId", (query) => query.eq("personId", person._id))
          .first()
          .pipe(
            Effect.orDie,
            Effect.zipWith(emailOf(person), (login, email) => ({
              email,
              id: person._id,
              login: Option.isSome(login) ? login.value.name : null,
              name: person.name,
            }))
          ),
      { concurrency: "unbounded" }
    );
    return Struct.assign(placed, { page });
  })
);

/**
 * Creates an active cohort in a period. Its grade is one its unit's level teaches,
 * its name is unique within the period without regard to case, and a period holds
 * at most COHORT_LIMIT cohorts.
 */
const create = FunctionImpl.make(
  spec,
  "create",
  Effect.fn("tenancy.cohorts.create")(function* ({ grade, name }) {
    const { person } = yield* Member;
    const period = yield* Period;
    yield* gradeTaught(period.unitId, grade);
    yield* checkCohort(period, { grade, name });
    return cohortView(
      yield* insertCohort(personActor(person), period, { grade, name })
    );
  })
);

/** Archives one active cohort, which then stays readable and refuses writes. */
const archive = FunctionImpl.make(
  spec,
  "archive",
  Effect.fn("tenancy.cohorts.archive")(function* () {
    const { person } = yield* Member;
    const cohort = yield* Cohort;
    const status: typeof CohortStatus.Type = "archived";
    yield* (yield* DatabaseWriter)
      .table(tenantCohortsTable)
      .replace(
        cohort._id,
        Struct.assign(Struct.omit(cohort, ["_creationTime", "_id"]), { status })
      )
      .pipe(Effect.orDie);
    yield* cohortAuthority.record(personActor(person), cohort, {
      type: "cohort.archived",
    });
    return cohortView(Struct.assign(cohort, { status }));
  })
);

/** Restores one archived cohort to active at the school level; see `restoreCohort`. */
const restore = FunctionImpl.make(
  spec,
  "restore",
  Effect.fn("tenancy.cohorts.restore")(function* ({ cohortId }) {
    const { person } = yield* Member;
    return cohortView(yield* restoreCohort(personActor(person), cohortId));
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(overview),
  Layer.provide(list),
  Layer.provide(detail),
  Layer.provide(activePeriod),
  Layer.provide(members),
  Layer.provide(create),
  Layer.provide(edit),
  Layer.provide(archive),
  Layer.provide(restore),
  Layer.provide(remove),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(tenantAccess),
  Layer.provide(periodAccess),
  Layer.provide(cohortAccess),
  GroupImpl.finalize
);
