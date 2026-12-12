import type { GenericId } from "@confect/core";
import type { InsightMasteryDoc } from "@repo/backend/confect/_generated/docs";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import insightCalibrationsTable from "@repo/backend/confect/_generated/tables/insightCalibrations";
import insightDraftsTable from "@repo/backend/confect/_generated/tables/insightDrafts";
import insightMasteryTable from "@repo/backend/confect/_generated/tables/insightMastery";
import insightNarrativesTable from "@repo/backend/confect/_generated/tables/insightNarratives";
import tenantCohortMembersTable from "@repo/backend/confect/_generated/tables/tenantCohortMembers";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import { Class } from "@repo/backend/confect/classroom/access";
import {
  classAccess,
  classAuthority,
} from "@repo/backend/confect/classroom/authority";
import { classView } from "@repo/backend/confect/classroom/class";
import { activePeriodsOf } from "@repo/backend/confect/classroom/classes/mine";
import { schoolKeys } from "@repo/backend/confect/classroom/forum/views";
import { chanceOf } from "@repo/backend/confect/insight/mastery";
import { sharedPracticeOf } from "@repo/backend/confect/insight/practice";
import spec from "@repo/backend/confect/insight/reads.spec";
import {
  draftField,
  narrativeField,
} from "@repo/backend/confect/insight/schema";
import member from "@repo/backend/confect/middleware/member.impl";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import session from "@repo/backend/confect/middleware/session.impl";
import { schemeForEntry } from "@repo/backend/confect/records/version";
import { emailOf } from "@repo/backend/confect/tenancy/email";
import { openText } from "@repo/backend/confect/vault/text";
import { Array as Arr, Effect, Layer, Option, Struct } from "effect";

/** The students one class view reads: more than a cohort holds. */
const STUDENT_PAGE = 100;

/** The competencies one student shows: more than one class's exams name. */
const SKILL_PAGE = 50;

/** What a reader sees of one standing. */
const skillOf = (row: InsightMasteryDoc) =>
  Struct.pick(row, [
    "competency",
    "earned",
    "observations",
    "possible",
    "rating",
  ]);

/** A student's standing in every competency of one period. */
const skillsOf = Effect.fn("insight.reads.skills")(function* (
  personId: GenericId.GenericId<"tenantPeople">,
  periodId: GenericId.GenericId<"tenantPeriods">
) {
  const rows = yield* (yield* DatabaseReader)
    .table(insightMasteryTable)
    .index("by_personId_and_periodId_and_competency", (query) =>
      query.eq("personId", personId).eq("periodId", periodId)
    )
    .take(SKILL_PAGE)
    .pipe(Effect.orDie);
  return Arr.map(rows, skillOf);
});

/** Whether the forecast may be shown: the newest month's test passed, or no month has tested it yet. */
const forecastsOn = Effect.fn("insight.reads.forecasts")(function* () {
  const newest = yield* (yield* DatabaseReader)
    .table(insightCalibrationsTable)
    .index("by_month", "desc")
    .first()
    .pipe(Effect.orDie);
  return Option.match(newest, {
    onNone: () => true,
    onSome: (test) => test.passed,
  });
});

/** A class's students, each with their standing, their chance of the KKTP, and the teacher's narrative. */
const ofClass = FunctionImpl.make(
  spec,
  "ofClass",
  Effect.fn("insight.reads.ofClass")(function* () {
    const row = yield* Class;
    const reader = yield* DatabaseReader;
    const scheme = yield* schemeForEntry(row.tenantId);
    const forecasts = yield* forecastsOn();
    const keys = yield* schoolKeys(row.tenantId);
    const members = yield* reader
      .table(tenantCohortMembersTable)
      .index("by_cohortId_and_personId", (query) =>
        query.eq("cohortId", row.cohortId)
      )
      .take(STUDENT_PAGE)
      .pipe(Effect.orDie);
    const students = yield* Effect.forEach(members, ({ personId }) =>
      Effect.gen(function* () {
        const person = yield* reader
          .table(tenantPeopleTable)
          .get(personId)
          .pipe(Effect.orDie);
        const narrative = yield* reader
          .table(insightNarrativesTable)
          .index("by_classId_and_personId", (query) =>
            query.eq("classId", row._id).eq("personId", personId)
          )
          .first()
          .pipe(Effect.orDie);
        const draft = yield* reader
          .table(insightDraftsTable)
          .index("by_classId_and_personId", (query) =>
            query.eq("classId", row._id).eq("personId", personId)
          )
          .first()
          .pipe(Effect.orDie);
        const skills = yield* skillsOf(personId, row.periodId);
        return {
          draft: Option.isSome(draft)
            ? {
                text:
                  draft.value.sealedText === undefined
                    ? null
                    : yield* openText(
                        keys,
                        draftField(draft.value),
                        draft.value.sealedText
                      ).pipe(Effect.orDie),
              }
            : null,
          email: yield* emailOf(person),
          id: personId,
          name: person.name,
          narrative: Option.isSome(narrative)
            ? {
                shared: narrative.value.sharedAt !== undefined,
                text: yield* openText(
                  keys,
                  narrativeField(narrative.value),
                  narrative.value.sealedText
                ).pipe(Effect.orDie),
              }
            : null,
          practice: yield* sharedPracticeOf(person),
          skills: Arr.map(skills, (skill) => ({
            ...skill,
            chance: forecasts
              ? chanceOf(skill.earned, skill.possible, scheme.kktp)
              : null,
          })),
        };
      })
    );
    return { forecasts, kktp: scheme.kktp, students };
  })
);

/**
 * One page of the active classes of the school's running periods whose Insight the caller reads:
 * the way in for the school's leaders, who read the classes of their scope and teach none of them.
 * The classes are paged on the school's index and kept only if the caller may read them, so a page
 * may come back short while more follow.
 */
const classes = FunctionImpl.make(
  spec,
  "classes",
  Effect.fn("insight.reads.classes")(function* ({ paginationOpts }) {
    const { tenant } = yield* Member;
    const running = Arr.map(
      yield* activePeriodsOf(tenant._id),
      (period) => period._id
    );
    const page = yield* (yield* DatabaseReader)
      .table(classesTable)
      .index("by_tenantId_and_slug", (query) =>
        query.eq("tenantId", tenant._id)
      )
      .paginate(paginationOpts)
      .pipe(Effect.orDie);
    const readable = yield* Effect.filter(
      Arr.filter(
        page.page,
        (row) => row.status === "active" && Arr.contains(running, row.periodId)
      ),
      (row) =>
        classAuthority
          .allowed(row)
          .pipe(Effect.map((actions) => Arr.contains(actions, "insight.view")))
    );
    return Struct.assign(page, { page: Arr.map(readable, classView) });
  })
);

/** The viewer's own standing in every competency of their newest period, without a chance. */
const mine = FunctionImpl.make(
  spec,
  "mine",
  Effect.fn("insight.reads.mine")(function* () {
    const { person } = yield* Member;
    const rows = yield* (yield* DatabaseReader)
      .table(insightMasteryTable)
      .index("by_personId_and_periodId_and_competency", (query) =>
        query.eq("personId", person._id)
      )
      .take(SKILL_PAGE)
      .pipe(Effect.orDie);
    const newest = Arr.reduce(
      rows,
      Option.none<(typeof rows)[number]>(),
      (kept, row) =>
        Option.isSome(kept) && kept.value.updatedAt >= row.updatedAt
          ? kept
          : Option.some(row)
    );
    return Arr.map(
      Arr.filter(rows, (row) =>
        Option.exists(newest, (kept) => kept.periodId === row.periodId)
      ),
      skillOf
    );
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(ofClass),
  Layer.provide(classes),
  Layer.provide(mine),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(classAccess),
  GroupImpl.finalize
);
