import type {
  ExamSittingsDoc,
  ExamsDoc,
} from "@repo/backend/confect/_generated/docs";
import { MiddlewareImpl } from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import examsTable from "@repo/backend/confect/_generated/tables/exams";
import { Authority } from "@repo/backend/confect/access/policy";
import type { SittingWithExam } from "@repo/backend/confect/exams/sittings/access";
import {
  Sitting,
  SittingAccess,
} from "@repo/backend/confect/exams/sittings/access";
import { cohortSittingLocked } from "@repo/backend/confect/exams/sittings/eligibility";
import { sittingKind } from "@repo/backend/confect/exams/sittings/kinds";
import type { Member } from "@repo/backend/confect/middleware/member.spec";
import { scopePlace } from "@repo/backend/confect/tenancy/authority";
import { Effect, Option } from "effect";

/**
 * Whether the Person is the account that created the sitting's exam. Only a claimed
 * Person has an account, so an unclaimed Person is never the author.
 */
export const isExamAuthor = (exam: ExamsDoc, member: Member["Service"]) => {
  const { account } = member.person;
  return account.state === "claimed" && exam.createdBy === account.userId;
};

/**
 * Reads the exam of a sitting beside its row. A sitting's exam is never deleted, so a
 * missing exam is a defect of the stored data.
 */
export const withExam = Effect.fn("exams.sittings.authority.exam")(function* (
  sitting: ExamSittingsDoc
) {
  const exam = yield* (yield* DatabaseReader)
    .table(examsTable)
    .get(sitting.examId)
    .pipe(Effect.orDie);
  return { ...sitting, exam };
});

/**
 * Loads a sitting by its ID with its exam, so every decision and view of the sitting reads the
 * exam once.
 */
const loadSitting = Effect.fn("exams.sittings.authority.load")(function* (
  id: ExamSittingsDoc["_id"]
) {
  const found = yield* Authority.load(sittingKind)(id);
  return yield* Option.match(found, {
    onNone: () => Effect.succeed(Option.none<SittingWithExam>()),
    onSome: (sitting) => withExam(sitting).pipe(Effect.asSome),
  });
});

/**
 * A sitting sits in its unit, so an archived unit locks it, and a closed sitting is
 * locked as well (ADR 0012, decision 3). A cohort sitting sits in its cohort too, so an
 * archived cohort or period locks it.
 */
export const sittingAuthority = Authority.make(sittingKind, loadSitting, {
  place: (row) =>
    Effect.all({
      cohort: cohortSittingLocked(row),
      placement: scopePlace({ kind: "unit", unitId: row.unitId }),
    }).pipe(
      Effect.map(({ cohort, placement }) => ({
        locked: placement.locked || cohort || row.state === "closed",
        units: placement.units,
      }))
    ),
  relations: {
    examAuthor: (row, member) => Effect.succeed(isExamAuthor(row.exam, member)),
  },
  tenantOf: (row) => row.tenantId,
});

/** Checks a sitting action on the sitting its access spec names, and provides the loaded sitting. */
export const sittingAccess = MiddlewareImpl.make(
  SittingAccess,
  sittingAuthority.middleware(Sitting)
);
