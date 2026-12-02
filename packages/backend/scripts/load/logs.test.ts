import { layer as nodeServicesLayer } from "@effect/platform-node/NodeServices";
import { describe, expect, it } from "@effect/vitest";
import { captureLogs, readServerRun } from "@repo/backend/scripts/load/logs";
import {
  Array as Arr,
  Effect,
  FileSystem,
  MutableList,
  Schema,
  Sink,
  Stream,
} from "effect";
import type { ChildProcess } from "effect/process";
import { ChildProcessSpawner } from "effect/process";

const encodeLine = Schema.encodeUnknownSync(
  Schema.fromJsonString(Schema.Unknown)
);

/** One completion of the log stream, as `convex logs --jsonl` prints it. */
const completion = (fields: Record<string, unknown>) =>
  encodeLine({
    executionTime: 0.0125,
    identifier: "exams/sittings.js:answer",
    kind: "Completion",
    logLines: [],
    timestamp: 1,
    udfType: "Mutation",
    usageStats: {
      databaseReadBytes: 1500,
      databaseReadDocuments: 14,
      databaseWriteBytes: 250,
    },
    ...fields,
  });

describe("load logs", () => {
  it.effect(
    "reads each execution's timing, reads, conflict and bandwidth, named by its kind, component and function",
    () =>
      Effect.gen(function* () {
        const text = Arr.join(
          [
            completion({}),
            completion({ error: "Uncaught Error: refused" }),
            completion({
              cachedResult: true,
              error: null,
              identifier: "exams/sittings.js:paper",
              udfType: "Query",
            }),
            completion({
              componentPath: "auth",
              identifier: "public.js:getSession",
              occInfo: { tableName: "sessions" },
              udfType: "Query",
            }),
            completion({ occInfo: {} }),
            encodeLine({ kind: "Progress", logLines: ["working"] }),
            encodeLine({ identifier: "broken", kind: "Completion" }),
            "not json",
            "",
          ],
          "\n"
        );
        const fs = yield* FileSystem.FileSystem;
        const directory = yield* fs.makeTempDirectoryScoped();
        yield* fs.writeFileString(`${directory}/functions.jsonl`, text);
        const run = yield* readServerRun(`${directory}/functions.jsonl`);
        expect(run.timings).toEqual([
          {
            failed: false,
            name: "mutation:exams/sittings:answer",
            value: 12.5,
          },
          { failed: true, name: "mutation:exams/sittings:answer", value: 12.5 },
          {
            failed: false,
            name: "query:exams/sittings:paper (cached)",
            value: 12.5,
          },
          { failed: false, name: "query:auth/public:getSession", value: 12.5 },
          {
            failed: false,
            name: "mutation:exams/sittings:answer",
            value: 12.5,
          },
        ]);
        expect(run.reads[0]).toEqual({
          failed: false,
          name: "mutation:exams/sittings:answer",
          value: 14,
        });
        expect(run.usage).toEqual({
          "mutation:exams/sittings:answer": {
            calls: 3,
            readBytes: 4500,
            readDocuments: 42,
            writeBytes: 750,
          },
          "query:auth/public:getSession": {
            calls: 1,
            readBytes: 1500,
            readDocuments: 14,
            writeBytes: 250,
          },
          "query:exams/sittings:paper (cached)": {
            calls: 1,
            readBytes: 1500,
            readDocuments: 14,
            writeBytes: 250,
          },
        });
        expect(run.conflicts).toEqual([
          {
            failed: true,
            name: "query:auth/public:getSession on sessions",
            value: 1,
          },
          {
            failed: true,
            name: "mutation:exams/sittings:answer on an unnamed table",
            value: 1,
          },
        ]);
      }).pipe(Effect.scoped, Effect.provide(nodeServicesLayer))
  );

  it.live(
    "streams the local backend's function log into the file while its scope lasts",
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const directory = yield* fs.makeTempDirectoryScoped();
        const path = `${directory}/functions.jsonl`;
        const commands = MutableList.make<ChildProcess.Command>();
        const spawner = ChildProcessSpawner.make((command) =>
          Effect.sync(() => {
            MutableList.append(commands, command);
            return ChildProcessSpawner.makeHandle({
              all: Stream.empty,
              exitCode: Effect.never,
              exitStatus: Effect.never,
              getInputFd: () => Sink.drain,
              getOutputFd: () => Stream.empty,
              isRunning: Effect.succeed(true),
              kill: () => Effect.void,
              pid: ChildProcessSpawner.ProcessId(1),
              stderr: Stream.empty,
              stdin: Sink.drain,
              stdout: Stream.succeed(new TextEncoder().encode(completion({}))),
              unref: Effect.succeed(Effect.void),
            });
          })
        );
        yield* Effect.scoped(
          Effect.andThen(
            captureLogs({ backend: directory }, path),
            Effect.sleep("50 millis")
          )
        ).pipe(
          Effect.provideService(
            ChildProcessSpawner.ChildProcessSpawner,
            spawner
          )
        );
        expect((yield* readServerRun(path)).timings).toHaveLength(1);
        const [command] = MutableList.toArray(commands);
        expect(command?._tag === "StandardCommand" && command.args).toEqual([
          "node_modules/convex/bin/main.js",
          "logs",
          "--jsonl",
          "--success",
        ]);
      }).pipe(Effect.scoped, Effect.provide(nodeServicesLayer))
  );
});
