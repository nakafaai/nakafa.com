import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import guardianConsentsTable from "@repo/backend/confect/_generated/tables/guardianConsents";
import {
  classOf,
  cohort,
  denied,
  firstPage,
  nf,
  period,
  teach,
} from "@repo/backend/test/classroom";
import type { Fixture } from "@repo/backend/test/guardians";
import {
  asStaffSchool,
  linkRow,
  NISN,
  setRoster,
  signInGuardian,
  startLink,
} from "@repo/backend/test/guardians";
import {
  defectOf,
  journal,
  TENANCY_NOW,
  tenancyFixture,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Effect, Exit } from "effect";

const { children, confirm, grades, narratives, withdraw } =
  refs.public.guardians.family;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(TENANCY_NOW);
});

/** The ledger rows of the school, oldest first. */
const ledger = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(guardianConsentsTable).index("by_creation_time").take(20)
);

/** A school with a key and Staff, a link to the student, and the guardian signed in. */
const linked = Effect.fn("test.guardians.family.linked")(function* (
  fixture: Fixture
) {
  yield* asStaffSchool(fixture);
  const link = yield* startLink(fixture);
  const guardian = yield* signInGuardian(fixture);
  return { guardian: guardian.client, link };
});

describe("guardians/links list search", () => {
  it.effect("finds a link by the student's name or by the address", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const { link } = yield* linked(fixture);
      const counselor = fixture.as("counselor");
      const listed = (search: string) =>
        counselor.query(refs.public.guardians.links.list, {
          ...firstPage,
          search,
          slug: nf,
        });
      expect((yield* listed("Stud")).page).toMatchObject([{ id: link.id }]);
      expect((yield* listed(link.email)).page).toMatchObject([{ id: link.id }]);
      expect((yield* listed("Teacher")).page).toEqual([]);
      expect((yield* listed("nobody@example.test")).page).toEqual([]);
    })
  );
});

describe("guardians/family children and confirm", () => {
  it.effect(
    "lists the guardian's child, and verifies the link with the right NISN",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        expect(yield* guardian.query(children, { slug: nf })).toEqual([
          {
            linkId: link.id,
            staffCheck: true,
            status: "pending",
            student: expect.objectContaining({
              id: fixture.people.student.personId,
              name: "Student",
            }),
          },
        ]);
        yield* setRoster(fixture, NISN);
        expect(
          (yield* guardian.query(children, { slug: nf }))[0]?.staffCheck
        ).toBe(false);
        expect(
          yield* guardian.mutation(confirm, {
            linkId: link.id,
            nisn: ` ${NISN} `,
            slug: nf,
          })
        ).toBe("verified");
        expect(yield* fixture.run(ledger)).toEqual([
          expect.objectContaining({
            action: "granted",
            checker: link.guardian.id,
            method: "address_nisn",
          }),
        ]);
        const entry = Arr.last(yield* fixture.run(journal));
        expect(entry).toMatchObject({
          _tag: "Some",
          value: {
            change: { method: "address_nisn", type: "guardian.linked" },
          },
        });
        expect(
          yield* guardian.mutation(confirm, {
            linkId: link.id,
            nisn: "9999999999",
            slug: nf,
          })
        ).toBe("verified");
      })
  );

  it.effect(
    "refuses a wrong NISN with the words of a wrong code, counts it for Staff, and stops after three",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        yield* setRoster(fixture, NISN);
        for (const nisn of ["9999999999", "not a nisn", "1111111111"]) {
          expect(
            yield* guardian.mutation(confirm, {
              linkId: link.id,
              nisn,
              slug: nf,
            })
          ).toBe("refused");
        }
        expect((yield* linkRow(fixture, link.id)).mismatches).toBe(3);
        expect(
          yield* guardian.mutation(confirm, {
            linkId: link.id,
            nisn: NISN,
            slug: nf,
          })
        ).toBe("refused");
        // With every try spent the parent waits for staff, instead of a form that can only refuse.
        expect(
          (yield* guardian.query(children, { slug: nf }))[0]?.staffCheck
        ).toBe(true);
        const listed = yield* fixture
          .as("counselor")
          .query(refs.public.guardians.links.list, { ...firstPage, slug: nf });
        expect(listed.page[0]).toMatchObject({
          mismatches: 3,
          status: "pending",
        });
      })
  );

  it.effect(
    "refuses the check without a NISN on file or past the link's term, and counts neither",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        expect(
          yield* guardian.mutation(confirm, {
            linkId: link.id,
            nisn: NISN,
            slug: nf,
          })
        ).toBe("refused");
        yield* setRoster(fixture, NISN);
        vi.setSystemTime(link.expiresAt);
        expect(
          yield* guardian.mutation(confirm, {
            linkId: link.id,
            nisn: NISN,
            slug: nf,
          })
        ).toBe("refused");
        expect((yield* linkRow(fixture, link.id)).mismatches).toBe(0);
      })
  );

  it.effect("keeps the check to the guardian of the link alone", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const { link } = yield* linked(fixture);
      for (const account of ["owner", "counselor", "student"] as const) {
        expect(
          yield* Effect.flip(
            fixture
              .as(account)
              .mutation(confirm, { linkId: link.id, nisn: NISN, slug: nf })
          )
        ).toMatchObject(denied("role"));
      }
      expect(
        yield* fixture.as("student").query(children, { slug: nf })
      ).toEqual([]);
    })
  );
});

describe("guardians/family withdraw", () => {
  it.effect(
    "ends a verified link at once with a withdrawn ledger row and closes the child's grades",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        yield* fixture
          .as("counselor")
          .mutation(refs.public.guardians.links.verify, {
            linkId: link.id,
            slug: nf,
          });
        const ended = yield* guardian.mutation(withdraw, {
          linkId: link.id,
          slug: nf,
        });
        expect(ended.status).toBe("withdrawn");
        expect(yield* fixture.run(ledger)).toEqual([
          expect.objectContaining({ action: "granted", method: "staff" }),
          expect.objectContaining({
            action: "withdrawn",
            checker: link.guardian.id,
            method: "staff",
          }),
        ]);
        const entry = Arr.last(yield* fixture.run(journal));
        expect(entry).toMatchObject({
          _tag: "Some",
          value: { change: { type: "guardian.withdrawn" } },
        });
        expect(
          yield* Effect.flip(
            guardian.query(grades, { linkId: link.id, slug: nf })
          )
        ).toMatchObject(denied("role"));
        expect(
          yield* guardian.mutation(withdraw, { linkId: link.id, slug: nf })
        ).toEqual(ended);
      })
  );

  it.effect(
    "ends a pending link without a ledger row, since no consent stood",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        const ended = yield* guardian.mutation(withdraw, {
          linkId: link.id,
          slug: nf,
        });
        expect(ended.status).toBe("withdrawn");
        expect(yield* fixture.run(ledger)).toEqual([]);
      })
  );

  it.effect(
    "fails a verified link that has lost its consent row as a defect",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        yield* fixture
          .as("counselor")
          .mutation(refs.public.guardians.links.verify, {
            linkId: link.id,
            slug: nf,
          });
        yield* fixture.run(
          Effect.gen(function* () {
            const writer = yield* DatabaseWriter;
            const rows = yield* (yield* DatabaseReader)
              .table(guardianConsentsTable)
              .index("by_linkId", (query) => query.eq("linkId", link.id))
              .take(5);
            yield* Effect.forEach(rows, (row) =>
              writer.table(guardianConsentsTable).delete(row._id)
            );
          })
        );
        const exit = yield* Effect.exit(
          guardian.mutation(withdraw, { linkId: link.id, slug: nf })
        );
        expect(Exit.isFailure(exit)).toBe(true);
        expect(defectOf(exit)).toContain("no consent row");
      })
  );
});

describe("guardians/family narratives", () => {
  it.effect("shows a verified guardian only what a teacher shared", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const { guardian, link } = yield* linked(fixture);
      yield* fixture
        .as("counselor")
        .mutation(refs.public.guardians.links.verify, {
          linkId: link.id,
          slug: nf,
        });
      const term = yield* period(fixture, fixture.units.smp);
      const group = yield* cohort(fixture, term.id, "X-1");
      const made = yield* classOf(fixture, group.id, "Fisika");
      yield* teach(fixture, made.id, fixture.people.teacher.personId);
      yield* fixture
        .as("admin")
        .mutation(refs.public.tenancy.placements.place, {
          cohortId: group.id,
          personId: fixture.people.student.personId,
          slug: nf,
        });
      const names = {
        classId: made.id,
        personId: fixture.people.student.personId,
        slug: nf,
      };
      const teacher = fixture.as("teacher");
      yield* teacher.mutation(refs.public.insight.narratives.write, {
        ...names,
        text: "Rajin.",
      });
      const read = guardian.query(narratives, { linkId: link.id, slug: nf });
      expect(yield* read).toEqual([]);
      yield* teacher.mutation(refs.public.insight.narratives.share, names);
      expect(yield* read).toMatchObject([
        { className: "Fisika X-1", text: "Rajin." },
      ]);
    })
  );
});

describe("guardians/family grades", () => {
  it.effect(
    "opens the child's released grades through a verified link, and never a draft",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const { guardian, link } = yield* linked(fixture);
        const term = yield* period(fixture, fixture.units.smp);
        const x1 = yield* cohort(fixture, term.id, "X-1");
        const fisika = yield* classOf(fixture, x1.id, "Fisika");
        const kimia = yield* classOf(fixture, x1.id, "Kimia");
        const biologi = yield* classOf(fixture, x1.id, "Biologi");
        yield* teach(fixture, fisika.id, fixture.people.teacher.personId);
        yield* teach(fixture, kimia.id, fixture.people.teacher.personId);
        yield* teach(fixture, biologi.id, fixture.people.teacher.personId);
        yield* fixture
          .as("admin")
          .mutation(refs.public.tenancy.placements.place, {
            cohortId: x1.id,
            personId: fixture.people.student.personId,
            slug: nf,
          });
        yield* fixture.as("admin").mutation(refs.public.records.schemes.store, {
          bands: [
            { label: "Cukup", minimum: 60 },
            { label: "Baik", minimum: 80 },
          ],
          effectiveFrom: 1,
          kktp: 75,
          slug: nf,
        });
        const enter = refs.public.records.grades.enter;
        const released = yield* fixture.as("teacher").mutation(enter, {
          classId: fisika.id,
          personId: fixture.people.student.personId,
          slug: nf,
          value: 82,
        });
        const below = yield* fixture.as("teacher").mutation(enter, {
          classId: kimia.id,
          personId: fixture.people.student.personId,
          slug: nf,
          value: 50,
        });
        yield* fixture.as("teacher").mutation(enter, {
          classId: biologi.id,
          personId: fixture.people.student.personId,
          slug: nf,
          value: 60,
        });
        for (const gradeId of [released.id, below.id]) {
          yield* fixture
            .as("teacher")
            .mutation(refs.public.records.grades.release, {
              gradeId,
              slug: nf,
            });
        }
        expect(
          yield* Effect.flip(
            guardian.query(grades, { linkId: link.id, slug: nf })
          )
        ).toMatchObject(denied("role"));
        yield* fixture
          .as("counselor")
          .mutation(refs.public.guardians.links.verify, {
            linkId: link.id,
            slug: nf,
          });
        expect(
          yield* guardian.query(grades, { linkId: link.id, slug: nf })
        ).toEqual([
          {
            band: "Baik",
            className: "Fisika X-1",
            id: released.id,
            kktp: "reached",
            period: term.name,
            value: 82,
          },
          {
            className: "Kimia X-1",
            id: below.id,
            kktp: "notReached",
            period: term.name,
            value: 50,
          },
        ]);
      })
  );
});
