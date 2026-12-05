import { describe, expect, it } from "@effect/vitest";
import { BLUEPRINT_PLAN, LoadPlan } from "@repo/backend/scripts/load/plan";
import { recorderLayer } from "@repo/backend/scripts/load/recorder";
import { LoadReport } from "@repo/backend/scripts/load/report";
import { runLoad } from "@repo/backend/scripts/load/run";
import { fakeServer } from "@repo/backend/test/load";
import { nodePlatform } from "@repo/backend/test/platform";
import { Array as Arr, Effect, FileSystem, Schema } from "effect";

/** The seats of one seats call, which the fake answers an account id for each. */
const SeatBatch = Schema.Struct({ seats: Schema.Array(Schema.Unknown) });

const encodeJson = Schema.encodeUnknownSync(
  Schema.fromJsonString(Schema.Unknown)
);

/** A plan of one student and one proctor that answers the fake exam's four questions in a moment. */
const plan = LoadPlan.make({
  ...BLUEPRINT_PLAN,
  changeShare: 0,
  disconnectShare: 0,
  entrySeconds: 0,
  minutes: 0.001,
  proctors: 1,
  questions: 4,
  rooms: 1,
  secondTabShare: 0,
  students: 1,
});

describe("load run", () => {
  it.live(
    "seeds the school, runs every student and proctor, audits the stored answers, and writes the report",
    () =>
      Effect.gen(function* () {
        const fake = fakeServer();
        const fs = yield* FileSystem.FileSystem;
        const directory = yield* fs.makeTempDirectoryScoped();
        const output = `${directory}/report.json`;
        const ledger = `${output}.acknowledged.jsonl`;
        const report = yield* runLoad({
          capture: (path) =>
            fs.writeFileString(
              path,
              encodeJson({
                executionTime: 0.01,
                identifier: "exams/sittings.js:answer",
                kind: "Completion",
                udfType: "Mutation",
                usageStats: {
                  databaseReadBytes: 2048,
                  databaseReadDocuments: 14,
                  databaseWriteBytes: 512,
                },
              })
            ),
          connect: () => fake.open,
          output,
          plan,
          run: (_operation, call) =>
            call.path === "exams/seed:seats"
              ? // A seats call answers the account id of each seat, in the order of the seats.
                Schema.decodeUnknownEffect(SeatBatch)(call.args).pipe(
                  Effect.map(({ seats }) =>
                    Arr.map(seats, (_seat, index) => `user-${index}`)
                  ),
                  Effect.orDie
                )
              : Effect.sync(() => {
                  if (call.path === "exams/seed:load") {
                    return {
                      examId: "e1",
                      sittings: [
                        { id: "s1", room: "Ruang 01", token: "AAAAAA" },
                      ],
                    };
                  }
                  if (call.path === "exams/seed:answers") {
                    // The answers come in two pages: this run's, then another run's after the cursor.
                    const first = encodeJson(call.args).includes(
                      '"cursor":null'
                    );
                    return {
                      continueCursor: "after-a1",
                      isDone: !first,
                      page: first
                        ? fake.saved.pipe(
                            Arr.fromIterable,
                            Arr.map(([question, saved]) => ({
                              attempt: "a1",
                              question,
                              response: saved.response,
                              version: saved.version,
                            }))
                          )
                        : [
                            {
                              attempt: "other",
                              question: "q1",
                              response: [],
                              version: 1,
                            },
                          ],
                    };
                  }
                  return null;
                }),
          school: Effect.succeed("sekolah"),
        }).pipe(Effect.provide(recorderLayer(ledger)));
        expect(yield* fs.readFileString(ledger)).toContain('"attempt":"a1"');
        expect(report.audit).toMatchObject({
          acknowledged: 4,
          lost: 0,
          stored: 4,
        });
        expect(report.client["mutation:answer"]?.count).toBe(4);
        expect(report.client["query:dashboard"]?.count).toBe(1);
        expect(report.server["mutation:exams/sittings:answer"]?.count).toBe(1);
        expect(report.client["driver:lag"]?.count).toBeGreaterThan(0);
        expect(report.reads["mutation:exams/sittings:answer"]?.p50).toBe(14);
        expect(report.conflicts).toEqual({});
        expect(report.passed).toBe(true);
        const written = yield* fs
          .readFileString(output)
          .pipe(
            Effect.flatMap(
              Schema.decodeEffect(Schema.fromJsonString(LoadReport))
            )
          );
        expect(written.audit).toEqual(report.audit);
        expect(yield* fs.readFileString(`${output}.md`)).toContain(
          "Verdict: pass."
        );
      }).pipe(Effect.scoped, Effect.provide(nodePlatform)),
    30_000
  );
});
