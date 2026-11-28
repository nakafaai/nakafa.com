import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import {
  batchText,
  denied,
  documentRowOf,
  newDocument,
  nf,
  otherSchoolTeacher,
  paragraphText,
} from "@repo/backend/test/editor";
import {
  slugOf,
  TENANCY_NOW,
  tenancyFixture,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Effect } from "effect";

const { open } = refs.public.editor.documents;
const other = slugOf("other");

describe("editor/documents open from a snapshot", () => {
  const { submit } = refs.public.editor.steps;
  const fold = refs.internal.editor.fold.fold;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
  });

  it.effect(
    "opens the snapshot with only the steps after it, and the session's record",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const teacher = fixture.as("teacher");
        const made = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        yield* teacher.mutation(submit, {
          batch: yield* batchText(0, "rina", 2),
          documentId: made,
          slug: nf,
        });
        yield* fixture.internal.mutation(fold, { documentId: made });
        yield* teacher.mutation(submit, {
          batch: yield* batchText(2, "rina", 1),
          documentId: made,
          slug: nf,
        });
        const opened = yield* teacher.query(open, {
          clientId: "rina",
          documentId: made,
          slug: nf,
        });
        expect(opened.snapshot.version).toBe(2);
        expect(Arr.map(opened.steps, (step) => step.version)).toEqual([3]);
        expect(opened.client).toEqual({ batch: "rina-2-1-1", version: 3 });
      })
  );

  it.effect(
    "answers no session record to a session the caller did not make, and none before the first batch",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const teacher = fixture.as("teacher");
        const made = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        yield* teacher.mutation(submit, {
          batch: yield* batchText(0, "rina", 1),
          documentId: made,
          slug: nf,
        });
        const fresh = yield* teacher.query(open, {
          clientId: "hendra",
          documentId: made,
          slug: nf,
        });
        const theirs = yield* fixture.as("admin").query(open, {
          clientId: "rina",
          documentId: made,
          slug: nf,
        });
        expect(fresh.client).toBeNull();
        expect(theirs.client).toBeNull();
      })
  );
});

describe("editor/documents create", () => {
  it.effect(
    "starts a document at head 0, with snapshot version 0 on the row the sweep reads",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const made = yield* newDocument(fixture);
        const row = yield* fixture.run(documentRowOf(made));
        expect(row).toMatchObject({ head: 0, snapshotVersion: 0 });
      })
  );
});

describe("editor/documents open", () => {
  it.effect(
    "opens a document to a teacher of its unit, and refuses a student of it",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const made = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        const opened = yield* fixture
          .as("teacher")
          .query(open, { clientId: "rina", documentId: made, slug: nf });
        const student = yield* fixture
          .as("student")
          .query(open, { clientId: "rina", documentId: made, slug: nf })
          .pipe(Effect.flip);
        expect(opened.steps).toEqual([]);
        expect(student).toMatchObject(denied("role"));
      })
  );

  it.effect(
    "refuses a document of this school to a teacher of another school",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const made = yield* newDocument(fixture, {
          content: paragraphText("Pengumuman"),
          scope: { kind: "tenant" },
        });
        const teacher = yield* otherSchoolTeacher(fixture);
        const refused = yield* teacher
          .query(open, { clientId: "rina", documentId: made, slug: other })
          .pipe(Effect.flip);
        expect(refused).toMatchObject(denied("resource"));
      })
  );
});
