import insightInternal from "@repo/backend/confect/_generated/refs/insight.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import insightDraftsTable from "@repo/backend/confect/_generated/tables/insightDrafts";
import insightMasteryTable from "@repo/backend/confect/_generated/tables/insightMastery";
import insightNarrativesTable from "@repo/backend/confect/_generated/tables/insightNarratives";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import spec from "@repo/backend/confect/insight/retention.spec";
import { Array as Arr, Duration, Effect, Layer, Option } from "effect";

/** Rows of each table one run deletes. */
const DELETE_BATCH = 200;

/**
 * Deletes a page of each table, unless the school restored the period, and runs again while a page came back full. A
 * school may delete an archived period once nothing holds it, Insight included (`periodHold`), so a run that finds no
 * period has nothing left to delete.
 */
const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("insight.retention.run")(function* ({ periodId }) {
    const reader = yield* DatabaseReader;
    const period = yield* reader
      .table(tenantPeriodsTable)
      .get(periodId)
      .pipe(
        Effect.asSome,
        Effect.catchTag("GetByIdFailure", () => Effect.succeedNone),
        Effect.orDie
      );
    if (Option.isNone(period) || period.value.status !== "archived") {
      return null;
    }
    const writer = yield* DatabaseWriter;
    const standings = yield* reader
      .table(insightMasteryTable)
      .index("by_periodId", (query) => query.eq("periodId", periodId))
      .take(DELETE_BATCH)
      .pipe(Effect.orDie);
    yield* Effect.forEach(
      standings,
      (row) => writer.table(insightMasteryTable).delete(row._id),
      { discard: true }
    ).pipe(Effect.orDie);
    const narratives = yield* reader
      .table(insightNarrativesTable)
      .index("by_periodId", (query) => query.eq("periodId", periodId))
      .take(DELETE_BATCH)
      .pipe(Effect.orDie);
    yield* Effect.forEach(
      narratives,
      (row) => writer.table(insightNarrativesTable).delete(row._id),
      { discard: true }
    ).pipe(Effect.orDie);
    const drafts = yield* reader
      .table(insightDraftsTable)
      .index("by_periodId", (query) => query.eq("periodId", periodId))
      .take(DELETE_BATCH)
      .pipe(Effect.orDie);
    yield* Effect.forEach(
      drafts,
      (row) => writer.table(insightDraftsTable).delete(row._id),
      { discard: true }
    ).pipe(Effect.orDie);
    if (
      Arr.some(
        [standings.length, narratives.length, drafts.length],
        (deleted) => deleted === DELETE_BATCH
      )
    ) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        insightInternal.retention.run,
        { periodId }
      );
    }
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  GroupImpl.finalize
);
