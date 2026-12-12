import type { GenericId } from "@confect/core";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import graduationLettersTable from "@repo/backend/confect/_generated/tables/graduationLetters";
import graduationsTable from "@repo/backend/confect/_generated/tables/graduations";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import type { PrintableLetter } from "@repo/backend/confect/records/letter";
import spec from "@repo/backend/confect/records/letters.spec";
import {
  openNisn,
  rosterEntryOf,
  schoolKeys,
} from "@repo/backend/confect/roster/entry";
import { personActor } from "@repo/backend/confect/tenancy/actor";
import { cohortAuthority } from "@repo/backend/confect/tenancy/authority";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { Clock, Effect, Layer, Struct } from "effect";

/** The issued letter a print names. Only an issue schedules a print, so another state is a defect. */
const issuedLetter = Effect.fn("records.letters.issued")(function* (
  letterId: GenericId.GenericId<"graduationLetters">
) {
  const letter = yield* (yield* DatabaseReader)
    .table(graduationLettersTable)
    .get(letterId)
    .pipe(Effect.orDie);
  if (letter.state !== "issued") {
    return yield* Effect.die("A print names a letter that is not issued.");
  }
  return letter;
});

/**
 * The printable copy of an issued SKL: its decision, its school with its NPSN, its class
 * group and period, the student's name and NISN, the copy of the transcript taken at issue,
 * and the public check's address of its hash, in the language of the unit's pages. Only a
 * student with a NISN on file in a unit with an NPSN gets a letter, so a missing one is a
 * defect.
 */
const printable = FunctionImpl.make(
  spec,
  "printable",
  Effect.fn("records.letters.printable")(function* ({ letterId }) {
    const letter = yield* issuedLetter(letterId);
    const reader = yield* DatabaseReader;
    const [graduation, cohort, period, unit, person, entry, keys] =
      yield* Effect.all([
        reader
          .table(graduationsTable)
          .get(letter.graduationId)
          .pipe(Effect.orDie),
        reader
          .table(tenantCohortsTable)
          .get(letter.cohortId)
          .pipe(Effect.orDie),
        reader
          .table(tenantPeriodsTable)
          .get(letter.periodId)
          .pipe(Effect.orDie),
        reader.table(tenantUnitsTable).get(letter.unitId).pipe(Effect.orDie),
        reader.table(tenantPeopleTable).get(letter.personId).pipe(Effect.orDie),
        rosterEntryOf(letter.personId).pipe(
          Effect.flatMap(Effect.fromOption),
          Effect.orDie
        ),
        schoolKeys(letter.tenantId),
      ]);
    const [nisn, npsn] = yield* Effect.all([
      openNisn(keys, entry).pipe(Effect.flatMap(Effect.fromOption)),
      Effect.fromNullishOr(unit.npsn),
    ]).pipe(Effect.orDie);
    const locale = unit.contentLanguage;
    const copy: typeof PrintableLetter.Type = {
      ...Struct.pick(graduation, ["date", "decision", "head", "nip", "place"]),
      average: letter.average,
      cohort: cohort.name,
      hash: letter.hash,
      locale,
      nisn,
      npsn,
      number: letter.number,
      period: period.name,
      school: unit.name,
      student: person.name,
      subjects: letter.subjects,
      verifyUrl: new URL(`/${locale}/verify/${letter.hash}`, SITE_ORIGIN).href,
    };
    return copy;
  })
);

/**
 * Locks an issued SKL with its stored PDF, and journals the lock on its class group with the
 * letter's ID and hash, as the principal who issued it (ADR 0033, S6).
 */
const lock = FunctionImpl.make(
  spec,
  "lock",
  Effect.fn("records.letters.lock")(function* ({ fileId, letterId }) {
    const letter = yield* issuedLetter(letterId);
    const now = yield* Clock.currentTimeMillis;
    yield* (yield* DatabaseWriter)
      .table(graduationLettersTable)
      .replace(letterId, {
        ...Struct.omit(letter, ["_creationTime", "_id"]),
        fileId,
        lockedAt: now,
        state: "locked",
      })
      .pipe(Effect.orDie);
    const reader = yield* DatabaseReader;
    const [cohort, issuer] = yield* Effect.all([
      reader.table(tenantCohortsTable).get(letter.cohortId).pipe(Effect.orDie),
      reader.table(tenantPeopleTable).get(letter.issuedBy).pipe(Effect.orDie),
    ]);
    yield* cohortAuthority.record(personActor(issuer), cohort, {
      hash: letter.hash,
      letter: letterId,
      type: "letter.locked",
    });
    return null;
  })
);

/** The printable copy of issued SKLs and their lock. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(printable),
  Layer.provide(lock),
  GroupImpl.finalize
);
