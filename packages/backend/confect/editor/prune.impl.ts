import editorInternal from "@repo/backend/confect/_generated/refs/editor.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import editorStepsTable from "@repo/backend/confect/_generated/tables/editorSteps";
import {
  isPrunable,
  PRUNE_PAGE_STEPS,
} from "@repo/backend/confect/editor/prune";
import spec from "@repo/backend/confect/editor/prune.spec";
import { snapshotVersionsOf } from "@repo/backend/confect/editor/store";
import {
  Array as Arr,
  Clock,
  Duration,
  Effect,
  HashMap,
  Layer,
  Option,
} from "effect";

/**
 * Deletes, in one page, the steps that a snapshot covers and that are old enough,
 * and starts the next page while the log has more. The page is read in creation
 * order. The snapshot version of each document of the page comes from its document
 * row, so the sweep never reads a snapshot row, which holds a whole document. A step
 * the snapshot does not cover yet, such as a step after the snapshot, stays in the log.
 */
const sweep = FunctionImpl.make(
  spec,
  "sweep",
  Effect.fn("editor.prune.sweep")(function* ({ cursor }) {
    const reader = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const now = yield* Clock.currentTimeMillis;
    const page = yield* reader
      .table(editorStepsTable)
      .index("by_creation_time")
      .paginate({ cursor, numItems: PRUNE_PAGE_STEPS })
      .pipe(Effect.orDie);
    const versions = yield* snapshotVersionsOf(
      Arr.dedupe(Arr.map(page.page, (step) => step.documentId))
    );
    const prunable = Arr.filter(page.page, (step) =>
      versions.pipe(
        HashMap.get(step.documentId),
        Option.exists((snapshotVersion) =>
          isPrunable({
            at: step._creationTime,
            now,
            snapshotVersion,
            version: step.version,
          })
        )
      )
    );
    yield* Effect.forEach(
      prunable,
      (step) => writer.table(editorStepsTable).delete(step._id),
      { discard: true }
    );
    const scheduler = yield* Scheduler;
    // A step that no snapshot covers yet stays in the log. Its document is folded now, so
    // a later sweep can prune the step once a snapshot holds it (ADR 0028).
    const unfolded = Arr.filter(page.page, (step) =>
      versions.pipe(
        HashMap.get(step.documentId),
        Option.exists((snapshotVersion) => step.version > snapshotVersion)
      )
    );
    yield* Effect.forEach(
      Arr.dedupe(Arr.map(unfolded, (step) => step.documentId)),
      (documentId) =>
        scheduler.runAfter(Duration.zero, editorInternal.fold.fold, {
          documentId,
        }),
      { discard: true }
    );
    if (!page.isDone) {
      yield* scheduler.runAfter(Duration.zero, editorInternal.prune.sweep, {
        cursor: page.continueCursor,
      });
    }
    return {
      deleted: prunable.length,
      done: page.isDone,
      scanned: page.page.length,
    };
  })
);

/** Implements the prune group of `prune.spec.ts`: the internal sweep of the step log. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(sweep),
  GroupImpl.finalize
);
