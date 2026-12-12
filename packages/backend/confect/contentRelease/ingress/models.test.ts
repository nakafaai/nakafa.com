import { RegisteredFunction } from "@confect/server";
import type confectSchema from "@repo/backend/confect/_generated/schema";
// @vitest-environment node

import { afterEach, assert, describe, expect, it } from "@effect/vitest";
import { ReleaseIdSchema } from "@nakafa/aksara-contracts/ids";
import type { ModelBuildWaitPolicy } from "@repo/backend/confect/contentRelease/ingress/models";
import {
  ModelBuildCoordinator,
  modelBuildCoordinatorLayer,
  waitForModelBuild,
} from "@repo/backend/confect/contentRelease/ingress/models";
import type {
  ModelBuildRestartArgs,
  ModelBuildRestartResult,
  ModelBuildStatus,
} from "@repo/backend/confect/contentRelease/models/spec";
import { convexModules } from "@repo/backend/confect/test.setup";
import { internal } from "@repo/backend/convex/_generated/api";
import schema from "@repo/backend/convex/schema";
import {
  CANDIDATE,
  seedVerifiedPair,
} from "@repo/backend/test/activation/fixture";
import { testRendererJson } from "@repo/backend/test/content/release";
import { convexTest } from "convex-test";
import type { Context } from "effect";
import {
  Array as Arr,
  Data,
  Duration,
  Effect,
  Fiber,
  Layer,
  MutableRef,
} from "effect";
import { TestClock } from "effect/testing";

/** Service shape of the private model-build coordinator. */
type ModelBuildCoordinatorService = Context.Service.Shape<
  typeof ModelBuildCoordinator
>;

const releaseId = ReleaseIdSchema.make("release-model-waiter");
afterEach(() => vi.useRealTimers());
class UnexpectedModelState extends Data.TaggedError("UnexpectedModelState")<{
  readonly operation: "restart" | "status";
}> {}

/** Allocates valid scheduler identities without executing their test jobs. */
const createScheduledJobIds = Effect.fn(
  "test.contentRelease.createScheduledJobIds"
)(function* () {
  const target = yield* Effect.sync(() => convexTest(schema, convexModules));
  return yield* Effect.all([
    Effect.promise(() =>
      target.mutation((ctx) =>
        ctx.scheduler.runAfter(0, internal.contentRelease.models.resume, {
          generation: 1,
          releaseId,
        })
      )
    ),
    Effect.promise(() =>
      target.mutation((ctx) =>
        ctx.scheduler.runAfter(0, internal.contentRelease.models.resume, {
          generation: 2,
          releaseId,
        })
      )
    ),
  ]);
});

/** Builds one deterministic model coordinator and records restart attempts. */
function makeCoordinator(
  statuses: readonly ModelBuildStatus[],
  restartResults: readonly ModelBuildRestartResult[] = []
) {
  const restarted = MutableRef.make<readonly ModelBuildRestartArgs[]>([]);
  let restartIndex = 0;
  let statusIndex = 0;
  const service: ModelBuildCoordinatorService = {
    restart: (args) => {
      MutableRef.update(restarted, Arr.append(args));
      const result = restartResults[restartIndex];
      restartIndex += 1;
      return result
        ? Effect.succeed(result)
        : Effect.die(
            new UnexpectedModelState({
              operation: "restart",
            })
          );
    },
    status: () => {
      const status = statuses[statusIndex];
      statusIndex += 1;
      return status
        ? Effect.succeed(status)
        : Effect.die(
            new UnexpectedModelState({
              operation: "status",
            })
          );
    },
  };
  return {
    restarts: () => MutableRef.get(restarted),
    service,
  };
}

/** Runs one waiter policy at the explicit Effect test boundary. */
function runWait(
  policy: ModelBuildWaitPolicy,
  service: ModelBuildCoordinatorService
) {
  return waitForModelBuild(releaseId, policy).pipe(
    Effect.provideService(ModelBuildCoordinator, service)
  );
}
describe("contentRelease/ingress/models", () => {
  it("restarts a canceled native build and observes its completed buffers", async () => {
    vi.useFakeTimers();
    const t = convexTest(schema, convexModules);
    await t.mutation(seedVerifiedPair);
    await t.mutation(internal.contentRelease.activate.prepare, {
      manifestHash: CANDIDATE.manifestHash,
      releaseId: CANDIDATE.releaseId,
      rendererJson: testRendererJson(),
    });
    await t.mutation(async (ctx) => {
      const build = await ctx.db.query("contentModelBuilds").unique();
      assert(build?.syncJobId);
      await ctx.scheduler.cancel(build.syncJobId);
    });
    const restarted = await t.action((ctx) =>
      Effect.runPromise(
        Effect.gen(function* () {
          const coordinator = yield* ModelBuildCoordinator;
          const failed = yield* coordinator.status(CANDIDATE.releaseId);
          assert(failed.phase === "failed");
          const result = yield* coordinator.restart({
            expectedGeneration: failed.syncGeneration,
            expectedJobId: failed.syncJobId,
            releaseId: CANDIDATE.releaseId,
          });
          const running = yield* coordinator.status(CANDIDATE.releaseId);
          return {
            result,
            running,
          };
        }).pipe(
          Effect.provide(
            Layer.provideMerge(
              modelBuildCoordinatorLayer,
              RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
            )
          )
        )
      )
    );
    expect(restarted).toMatchObject({
      result: {
        status: "restarted",
        syncGeneration: 2,
      },
      running: {
        phase: "building",
        syncGeneration: 2,
      },
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    await expect(
      t.action((ctx) =>
        Effect.runPromise(
          waitForModelBuild(CANDIDATE.releaseId, "observe").pipe(
            Effect.provide(
              Layer.provideMerge(
                modelBuildCoordinatorLayer,
                RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
              )
            )
          )
        )
      )
    ).resolves.toBeNull();
  });
  it.effect("observes failure without an unauthorized restart", () =>
    Effect.gen(function* () {
      const [failedJobId] = yield* createScheduledJobIds();
      const { restarts, service } = makeCoordinator([
        {
          phase: "failed",
          releaseId,
          syncGeneration: 1,
          syncJobId: failedJobId,
        },
      ]);
      expect(
        yield* runWait("observe", service).pipe(Effect.flip)
      ).toMatchObject({
        _tag: "ReleaseError",
        code: "CONTENT_RELEASE_INTEGRITY",
      });
      expect(restarts()).toEqual([]);
    })
  );
  it.effect("restarts one failed build and follows its winning lineage", () =>
    Effect.gen(function* () {
      const [failedJobId, successorJobId] = yield* createScheduledJobIds();
      const { restarts, service } = makeCoordinator(
        [
          {
            phase: "failed",
            releaseId,
            syncGeneration: 1,
            syncJobId: failedJobId,
          },
          {
            phase: "completed",
            releaseId,
          },
        ],
        [
          {
            status: "restarted",
            syncGeneration: 2,
            syncJobId: successorJobId,
          },
        ]
      );
      expect(yield* runWait("restart-failed-once", service)).toBeUndefined();
      expect(restarts()).toEqual([
        {
          expectedGeneration: 1,
          expectedJobId: failedJobId,
          releaseId,
        },
      ]);
    })
  );
  it.effect("follows a concurrent winner after a stale restart", () =>
    Effect.gen(function* () {
      const [failedJobId] = yield* createScheduledJobIds();
      const { restarts, service } = makeCoordinator(
        [
          {
            phase: "failed",
            releaseId,
            syncGeneration: 1,
            syncJobId: failedJobId,
          },
          {
            phase: "ready",
            releaseId,
          },
        ],
        [
          {
            status: "stale",
          },
        ]
      );
      expect(yield* runWait("restart-failed-once", service)).toBeUndefined();
      expect(restarts()).toHaveLength(1);
    })
  );
  it.effect("fails after the sole restarted lineage also fails", () =>
    Effect.gen(function* () {
      const [failedJobId, successorJobId] = yield* createScheduledJobIds();
      const { restarts, service } = makeCoordinator(
        [
          {
            phase: "failed",
            releaseId,
            syncGeneration: 1,
            syncJobId: failedJobId,
          },
          {
            phase: "failed",
            releaseId,
            syncGeneration: 2,
            syncJobId: successorJobId,
          },
        ],
        [
          {
            status: "restarted",
            syncGeneration: 2,
            syncJobId: successorJobId,
          },
        ]
      );
      expect(
        yield* runWait("restart-failed-once", service).pipe(Effect.flip)
      ).toMatchObject({
        code: "CONTENT_RELEASE_INTEGRITY",
      });
      expect(restarts()).toHaveLength(1);
    })
  );
  it.effect("polls actual running state until the build is ready", () =>
    Effect.gen(function* () {
      const [runningJobId] = yield* createScheduledJobIds();
      const { restarts, service } = makeCoordinator([
        {
          phase: "building",
          releaseId,
          syncGeneration: 1,
          syncJobId: runningJobId,
        },
        {
          phase: "ready",
          releaseId,
        },
      ]);
      const waiting = yield* runWait("observe", service).pipe(Effect.forkChild);
      yield* TestClock.adjust(Duration.millis(100));
      expect(yield* Fiber.join(waiting)).toBeUndefined();
      expect(restarts()).toEqual([]);
    })
  );
});
