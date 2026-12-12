import { RegisteredConvexFunction } from "@confect/server";
import { SignedContentArtifactSchema } from "@nakafa/aksara-contracts/content";
import { SignedContentReleaseSchema } from "@nakafa/aksara-contracts/release";
import type { RollbackRecord } from "@nakafa/aksara-contracts/release/rollback/spec";
import {
  isRollbackUpsert,
  RollbackPageSchema,
} from "@nakafa/aksara-contracts/release/rollback/spec";
import { RoutePageSchema } from "@nakafa/aksara-contracts/release/route/page";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import contentReleases from "@repo/backend/confect/_generated/tables/contentReleases";
import type { stageEnvelopeValidator } from "@repo/backend/confect/contentRelease/envelope.spec";
import { makePublicationReceipt } from "@repo/backend/confect/contentRelease/receipt";
import type { MutationCtx } from "@repo/backend/convex/_generated/server";
import type schema from "@repo/backend/convex/schema";
import { testTextTree } from "@repo/backend/test/content/artifact";
import {
  TEST_PROOF_RENDERER,
  testSignedRelease,
} from "@repo/backend/test/content/proof";
import { testReleaseJson } from "@repo/backend/test/content/release";
import {
  activateRollbackFixture,
  insertRollbackItem,
  insertRoute,
} from "@repo/backend/test/content/rollback";
import { encodeJsonText } from "@repo/utilities/json";
import type { TestConvex } from "convex-test";
import { Data, Effect, Schema } from "effect";

type StoredRollbackEnvelope = typeof stageEnvelopeValidator.Type;
export class UnexpectedRollbackTestState extends Data.TaggedError(
  "UnexpectedRollbackTestState"
)<{
  readonly operation:
    | "activate-release"
    | "select-body-request"
    | "select-body-record"
    | "select-route-request";
}> {}

/** Stores the exact authenticated release and active identity under test. */
const storeAuthenticatedRelease = Effect.fn(
  "test.contentRelease.storeAuthenticatedRelease"
)(function* (
  ctx: MutationCtx,
  itemCount: number,
  routeCount: number,
  release: Effect.Success<ReturnType<typeof testSignedRelease>>
) {
  yield* Effect.promise(() =>
    activateRollbackFixture(ctx, itemCount, routeCount)
  );
  const stored = yield* Effect.promise(() =>
    ctx.db.query("contentReleases").unique()
  );
  const state = yield* Effect.promise(() =>
    ctx.db.query("contentState").unique()
  );
  if (!(stored && state)) {
    return yield* Effect.die(
      new UnexpectedRollbackTestState({
        operation: "activate-release",
      })
    );
  }
  const releaseDocument = yield* Schema.decodeEffect(contentReleases.Doc)(
    stored
  );
  yield* Effect.promise(() =>
    ctx.db.patch("contentReleases", stored._id, {
      receiptJson: encodeJsonText(
        makePublicationReceipt(releaseDocument, release)
      ),
      releaseJson: encodeJsonText(release),
      rendererJson: encodeJsonText(TEST_PROOF_RENDERER),
    })
  );
  yield* Effect.promise(() =>
    ctx.db.patch("contentState", state._id, {
      activeManifestHash: release.manifestHash,
    })
  );
});

/** Activates one authenticated release that the ingress may replay. */
export const activateAuthenticatedRelease = Effect.fn(
  "test.contentRelease.activateAuthenticatedRelease"
)(function* (
  target: TestConvex<typeof schema>,
  itemCount: number,
  routeCount = itemCount
) {
  const runtimeServices = yield* Effect.context<never>();
  const unsigned = yield* Schema.decodeEffect(
    Schema.fromJsonString(SignedContentReleaseSchema)
  )(
    testReleaseJson({
      itemCount,
      rendererHash: TEST_PROOF_RENDERER.hash,
      routeCount,
    })
  );
  const release = yield* testSignedRelease(unsigned.manifest);
  yield* Effect.promise(() =>
    target.mutation((ctx) =>
      Effect.runPromiseWith(runtimeServices)(
        storeAuthenticatedRelease(ctx, itemCount, routeCount, release).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    )
  );
  return release;
});

/** Inserts rollback body rows in the original deterministic order. */
export const insertRollbackItems = Effect.fn(
  "test.contentRelease.insertRollbackItems"
)(function* (ctx: MutationCtx, itemCount: number) {
  for (let index = 0; index < itemCount; index += 1) {
    yield* Effect.promise(() =>
      insertRollbackItem(ctx, index, false, "return {};", {
        authenticatedArtifact: true,
      })
    );
  }
});

/** Inserts every prior and current route pair in deterministic order. */
export const insertRollbackRoutes = Effect.fn(
  "test.contentRelease.insertRollbackRoutes"
)(function* (ctx: MutationCtx, routeCount: number) {
  for (let index = 0; index < routeCount; index += 1) {
    const publicPath = `test/route-${index}`;
    yield* Effect.promise(() =>
      insertRoute(ctx, {
        contentKey: `test:prior-${index}`,
        index,
        publicPath,
        releaseId: "release-base",
        sequence: 0,
      })
    );
    yield* Effect.promise(() =>
      insertRoute(ctx, {
        contentKey: `test:current-${index}`,
        index,
        publicPath,
      })
    );
  }
});

/** Reads one activated release envelope without running the rollback query. */
export const readRollbackEnvelope = Effect.fn(
  "test.contentRelease.readRollbackEnvelope"
)(function* (target: TestConvex<typeof schema>) {
  const stored = yield* Effect.promise(() =>
    target.run((ctx) => ctx.db.query("contentReleases").unique())
  );
  if (!stored) {
    return yield* Effect.die(
      new UnexpectedRollbackTestState({
        operation: "activate-release",
      })
    );
  }
  return {
    releaseJson: stored.releaseJson,
    rendererJson: stored.rendererJson,
    role: stored.role,
  } satisfies StoredRollbackEnvelope;
});

/**
 * Decodes one rollback response from the JSON text its action returns. Decoded
 * artifacts hold tree elements, whose `$node` key a Convex value may not name, so
 * the action returns text and the test decodes it outside the Convex boundary.
 */
export const decodeRollbackResponse = Effect.fn(
  "test.contentRelease.decodeResponse"
)(function* (text: string) {
  return yield* Schema.decodeEffect(
    Schema.fromJsonString(Schema.Union([RollbackPageSchema, RoutePageSchema]))
  )(text).pipe(Effect.orDie);
});

/** Inflates one authenticated artifact so its record crosses the page ceiling. */
export const inflateRecord = Effect.fn("test.contentRelease.inflateRecord")(
  function* (record: RollbackRecord, byteLength: number) {
    const { current } = record;
    if (!isRollbackUpsert(current)) {
      return yield* new UnexpectedRollbackTestState({
        operation: "select-body-record",
      });
    }
    return {
      ...record,
      current: {
        ...current,
        artifact: yield* Schema.decodeEffect(SignedContentArtifactSchema)({
          ...current.artifact,
          payload: {
            ...current.artifact.payload,
            contentTree: testTextTree("x".repeat(byteLength)),
          },
        }).pipe(Effect.orDie),
      },
    } satisfies RollbackRecord;
  }
);
