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
import insightCalibrationsTable from "@repo/backend/confect/_generated/tables/insightCalibrations";
import insightScoresTable from "@repo/backend/confect/_generated/tables/insightScores";
import { verdictOf } from "@repo/backend/confect/insight/calibration";
import spec from "@repo/backend/confect/insight/calibration.spec";
import {
  Array as Arr,
  DateTime,
  Duration,
  Effect,
  Layer,
  Number as Num,
  String as Str,
} from "effect";

/** Sitting scores one run counts. */
const SCORE_BATCH = 200;

/** A month's name as a calendar writes it, `YYYY-MM`. */
const monthOf = (day: DateTime.Utc) =>
  day.pipe(DateTime.formatIsoDateUtc, Str.slice(0, "YYYY-MM".length));

/** Counts one page of the scores before this month, and writes the month's verdict after the last. */
const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("insight.calibration.run")(function* ({
    count,
    cursor,
    errors,
    reached,
  }) {
    const start = DateTime.startOf(yield* DateTime.now, "month");
    const page = yield* (yield* DatabaseReader)
      .table(insightScoresTable)
      .index("by_at", (query) => query.lt("at", DateTime.toEpochMillis(start)))
      .paginate({ cursor, numItems: SCORE_BATCH })
      .pipe(Effect.orDie);
    const writer = yield* DatabaseWriter;
    yield* Effect.forEach(
      page.page,
      (score) => writer.table(insightScoresTable).delete(score._id),
      { discard: true }
    ).pipe(Effect.orDie);
    const totals = {
      count: count + Num.sumAll(Arr.map(page.page, (score) => score.count)),
      errors: errors + Num.sumAll(Arr.map(page.page, (score) => score.errors)),
      reached:
        reached + Num.sumAll(Arr.map(page.page, (score) => score.reached)),
    };
    if (!page.isDone) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        insightInternal.calibration.run,
        { ...totals, cursor: page.continueCursor }
      );
      return null;
    }
    if (totals.count === 0) {
      return null;
    }
    yield* writer
      .table(insightCalibrationsTable)
      .insert({
        ...verdictOf(totals),
        month: start.pipe(DateTime.subtract({ days: 1 }), monthOf),
      })
      .pipe(Effect.orDie);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  GroupImpl.finalize
);
