import type { Id } from "@repo/backend/confect/_generated/id";
import examsPublic from "@repo/backend/confect/_generated/refs/exams";
import type { Recorder } from "@repo/backend/scripts/load/recorder";
import { timed } from "@repo/backend/scripts/load/recorder";
import type { Seating } from "@repo/backend/scripts/load/student";
import type { Wire } from "@repo/backend/scripts/load/wire";
import { watch } from "@repo/backend/scripts/load/wire";
import type { Scope } from "effect";
import { Array as Arr, Deferred, Effect, MutableHashSet, Queue } from "effect";

const sittings = examsPublic.sittings;
const { offline } = examsPublic.screens;

/** The seats that one page of a room's dashboard holds, the most the dashboard serves. */
const PAGE_SIZE = 100;

/**
 * One proctor of a run: the room it watches, `open`, which opens its browser's connection for
 * as long as its scope lasts, and `done`, which completes once every student has finished.
 */
interface ProctorInput {
  readonly done: Deferred.Deferred<void>;
  readonly open: Effect.Effect<Wire, never, Recorder | Scope.Scope>;
  readonly seating: Omit<typeof Seating.Type, "token">;
}

/**
 * Watches one room as a proctor's dashboard does until the run is done (K25): the first page of
 * the room's seats, the seats that went silent, and each seat's latest answer, which the dashboard
 * reads per seat so an answer runs only that seat's query again. A seat is watched from the first
 * page that shows it, and each first read is recorded with its timing.
 */
export const runProctor = Effect.fn("load.proctor")(function* (
  input: ProctorInput
) {
  const { sittingId, slug } = input.seating;
  const wire = yield* input.open;
  const seats = yield* Queue.unbounded<Id<"examAttempts">>();
  const seen = MutableHashSet.empty<Id<"examAttempts">>();
  const page = yield* watch(
    wire,
    sittings.dashboard,
    { paginationOpts: { cursor: null, numItems: PAGE_SIZE }, sittingId, slug },
    (dashboard) => {
      for (const attempt of dashboard.attempts.page) {
        if (!MutableHashSet.has(seen, attempt.id)) {
          MutableHashSet.add(seen, attempt.id);
          Queue.offerUnsafe(seats, attempt.id);
        }
      }
    }
  );
  yield* timed("query:dashboard", Deferred.await(page)).pipe(Effect.result);
  const silent = yield* watch(
    wire,
    offline,
    { sittingId, slug },
    () => undefined
  );
  yield* timed("query:offline", Deferred.await(silent)).pipe(Effect.result);
  // Each seat that a page shows is watched until the run is done.
  yield* input.done.pipe(
    Deferred.await,
    Effect.raceFirst(
      Effect.forever(
        Queue.take(seats).pipe(
          Effect.flatMap((attemptId) =>
            watch(
              wire,
              sittings.lastAnswer,
              { attemptId, sittingId, slug },
              () => undefined
            ).pipe(
              Effect.flatMap((answered) =>
                timed("query:lastAnswer", Deferred.await(answered)).pipe(
                  Effect.result
                )
              )
            )
          )
        )
      )
    )
  );
  return Arr.fromIterable(seen).length;
}, Effect.scoped);
