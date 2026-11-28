import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import {
  batchText,
  clientRows,
  documentRows,
  newDocument,
  nf,
  paragraphText,
  snapshotRows,
  stepRows,
} from "@repo/backend/test/editor";
import { TENANCY_NOW, tenancyFixture } from "@repo/backend/test/tenancy";
import { Array as Arr, Effect } from "effect";

const steps = refs.public.editor.steps;
const fold = refs.internal.editor.fold.fold;
const deletion = refs.internal.editor.deletion;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(TENANCY_NOW);
});

describe("editor/deletion document", () => {
  it.effect(
    "deletes a document with its steps, its snapshot, and its session records, and no other document's rows",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const teacher = fixture.as("teacher");
        const removed = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        const kept = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        yield* teacher.mutation(steps.submit, {
          batch: yield* batchText(0, "rina", 2),
          documentId: removed,
          slug: nf,
        });
        yield* fixture.as("admin").mutation(steps.submit, {
          batch: yield* batchText(2, "hendra", 1),
          documentId: removed,
          slug: nf,
        });
        yield* teacher.mutation(steps.submit, {
          batch: yield* batchText(0, "rina", 1),
          documentId: kept,
          slug: nf,
        });
        yield* fixture.internal.mutation(fold, { documentId: removed });
        expect(yield* fixture.run(clientRows)).toHaveLength(3);
        const done = yield* fixture.internal.mutation(deletion.document, {
          documentId: removed,
        });
        expect(done).toEqual({ done: true });
        expect(
          Arr.map(yield* fixture.run(documentRows), (row) => row._id)
        ).toEqual([kept]);
        expect(
          Arr.map(yield* fixture.run(snapshotRows), (row) => row.documentId)
        ).toEqual([kept]);
        expect(
          Arr.map(yield* fixture.run(stepRows), (row) => row.documentId)
        ).toEqual([kept]);
        expect(
          Arr.map(yield* fixture.run(clientRows), (row) => row.documentId)
        ).toEqual([kept]);
      })
  );

  it.effect(
    "deletes the steps of a document one page at a time, and finishes the rest through the scheduler",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const teacher = fixture.as("teacher");
        const made = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        // Seventy steps in calls of the batch limit, with each fold run before the next call.
        for (const version of [0, 32, 64]) {
          yield* teacher.mutation(steps.submit, {
            batch: yield* batchText(version, "rina", version === 64 ? 6 : 32),
            documentId: made,
            slug: nf,
          });
          yield* fixture.finishScheduled();
        }
        const firstPage = yield* fixture.internal.mutation(deletion.document, {
          documentId: made,
        });
        expect(firstPage).toEqual({ done: false });
        expect(yield* fixture.run(stepRows)).toHaveLength(6);
        yield* fixture.finishScheduled();
        expect(yield* fixture.run(stepRows)).toEqual([]);
        expect(yield* fixture.run(documentRows)).toEqual([]);
        expect(yield* fixture.run(snapshotRows)).toEqual([]);
      })
  );

  it.effect(
    "deletes the session records of a document one page at a time, and finishes the rest through the scheduler",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const teacher = fixture.as("teacher");
        const made = yield* newDocument(fixture, {
          content: paragraphText("Soal"),
          scope: { kind: "unit", unitId: fixture.units.smp },
        });
        // One session per step, so the head reaches 65 and every session holds a record. Each
        // fold runs before the next call, so the backlog stays within one read.
        for (const index of Arr.makeBy(65, (step) => step)) {
          yield* teacher.mutation(steps.submit, {
            batch: yield* batchText(index, `rina-${index}`, 1),
            documentId: made,
            slug: nf,
          });
          yield* fixture.finishScheduled();
        }
        const firstPage = yield* fixture.internal.mutation(deletion.document, {
          documentId: made,
        });
        expect(firstPage).toEqual({ done: false });
        yield* fixture.finishScheduled();
        expect(yield* fixture.run(clientRows)).toEqual([]);
        expect(yield* fixture.run(stepRows)).toEqual([]);
        expect(yield* fixture.run(documentRows)).toEqual([]);
      })
  );
});
