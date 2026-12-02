// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { ContentFamilySchema } from "@nakafa/aksara-contracts/content";
import {
  Ed25519SignatureSchema,
  ReleaseIdSchema,
} from "@nakafa/aksara-contracts/ids";
import { SignedContentReleaseSchema } from "@nakafa/aksara-contracts/release";
import { RendererManifestEnvelopeSchema } from "@nakafa/aksara-contracts/renderer/contract";
import { PublicationResponseSchema } from "@nakafa/aksara-contracts/transport/response";
import { convexModules } from "@repo/backend/confect/test.setup";
import { internal } from "@repo/backend/convex/_generated/api";
import schema from "@repo/backend/convex/schema";
import {
  publishIngressCandidate,
  publishIngressRecovery,
  sendPublication,
} from "@repo/backend/test/content/dispatch";
import {
  ingressReleaseId,
  itWithIngressFixture,
  makeIngressFixture,
} from "@repo/backend/test/content/ingress";
import {
  TEST_PROOF_RENDERER,
  testProofRenderer,
  testSignedRelease,
} from "@repo/backend/test/content/proof";
import type { TestIdentity } from "@repo/backend/test/content/state";
import {
  insertAbortedRelease,
  insertActiveRelease,
  insertTestState,
  insertZeroRelease,
} from "@repo/backend/test/content/state";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Schema } from "effect";

vi.mock("@repo/backend/content/trust", async () => {
  const { TEST_KEY_ID, TEST_KEY_RESOLVER } = await import(
    "@repo/backend/test/content/proof"
  );
  return {
    activeContentSigningKeyId: TEST_KEY_ID,
    contentKeyResolver: TEST_KEY_RESOLVER,
  };
});

const ReleaseJsonSchema = Schema.fromJsonString(SignedContentReleaseSchema);
const RendererJsonSchema = Schema.fromJsonString(
  RendererManifestEnvelopeSchema
);
const ResponsesJsonSchema = PublicationResponseSchema.pipe(
  Schema.Array,
  Schema.fromJsonString
);

describe("content publication Node dispatch", () => {
  it.effect(
    "reports explicit active absence when a candidate assumes a nonexistent base",
    () =>
      Effect.gen(function* () {
        const { ingressRelease } = yield* makeIngressFixture();
        const release = yield* testSignedRelease({
          ...ingressRelease.manifest,
          baseReleaseId: ReleaseIdSchema.make("release-missing-base"),
          baseManifestHash: ingressRelease.manifestHash,
          baseActiveAppLocales: ingressRelease.manifest.activeAppLocales,
        });
        yield* Effect.promise(async () => {
          const t = convexTest(schema, convexModules);
          await expect(
            sendPublication(t, {
              operation: "stageRelease",
              release,
              rendererManifest: TEST_PROOF_RENDERER,
            })
          ).resolves.toMatchObject({
            ok: false,
            failure: { kind: "stale-base", activeReleaseId: null },
          });
        });
      })
  );

  itWithIngressFixture(
    "publishes one authenticated release through every lifecycle boundary",
    async ({ ingressRelease }) => {
      const t = convexTest(schema, convexModules);
      const candidateResponses = await publishIngressCandidate(t);
      expect(
        Arr.every(candidateResponses, ({ ok }) => ok),
        Schema.encodeSync(ResponsesJsonSchema)(candidateResponses)
      ).toBe(true);
      expect(
        Arr.map(
          candidateResponses,
          (response) => response.ok && response.operation
        )
      ).toEqual([
        "stageRelease",
        "current",
        "stageGroup",
        "status",
        "verify",
        "rollbackPage",
        "routePage",
      ]);

      const recoveryResponses = await publishIngressRecovery(t);
      expect(
        Arr.every(recoveryResponses, ({ ok }) => ok),
        Schema.encodeSync(ResponsesJsonSchema)(recoveryResponses)
      ).toBe(true);
      expect(recoveryResponses[3]).toMatchObject({
        ok: true,
        value: { kind: "missing" },
      });
      expect(recoveryResponses[8]).toMatchObject({
        ok: true,
        value: { kind: "completed" },
      });
      expect(recoveryResponses[10]).toMatchObject({
        ok: true,
        value: { heads: [] },
      });
      await expect(
        sendPublication(t, {
          activeManifestHash: ingressRelease.manifestHash,
          activeReleaseId: ingressReleaseId,
          cursor: "invalid-cursor",
          family: "material",
          limit: 10,
          operation: "headPage",
        })
      ).resolves.toMatchObject({
        failure: {
          code: "CONTENT_RELEASE_STATE",
          kind: "rejected",
          operation: "headPage",
        },
        ok: false,
      });
    }
  );

  it("dispatches cleanup without accepting a caller-owned cursor", async () => {
    const t = convexTest(schema, convexModules);
    await t.mutation(insertAbortedRelease);

    const first = await sendPublication(t, {
      operation: "cleanup",
      releaseId: "release-cleanup-dispatch",
    });
    const repeated = await sendPublication(t, {
      operation: "cleanup",
      releaseId: "release-cleanup-dispatch",
    });
    expect(first).toMatchObject({ ok: true, value: { complete: true } });
    expect(repeated).toEqual(first);
  });

  it("dispatches operator acceptance for one exact retained inverse", async () => {
    const t = convexTest(schema, convexModules);
    const active = {
      manifestHash: `sha256:${"8".repeat(64)}`,
      releaseId: "release-dispatch-active",
      sequence: 1,
    } satisfies TestIdentity;
    const recovery = {
      manifestHash: `sha256:${"9".repeat(64)}`,
      releaseId: "release-dispatch-recovery",
      sequence: 2,
    } satisfies TestIdentity;
    await t.mutation(async (ctx) => {
      await insertZeroRelease(ctx, {
        ...active,
        ownership: {
          base: [],
          result: ContentFamilySchema.literals,
        },
        role: "candidate",
        status: "completed",
      });
      await insertZeroRelease(ctx, {
        ...recovery,
        base: active,
        originReleaseId: active.releaseId,
        ownership: {
          base: ContentFamilySchema.literals,
          result: [],
        },
        role: "recovery",
        status: "verified",
      });
      await insertTestState(ctx, { active, nextSequence: 3, recovery });
    });

    await expect(
      sendPublication(t, {
        operation: "accept",
        recoveryId: recovery.releaseId,
        releaseId: active.releaseId,
      })
    ).resolves.toMatchObject({
      ok: true,
      operation: "accept",
      value: { complete: true, releaseId: recovery.releaseId },
    });
  });

  itWithIngressFixture(
    "returns the authoritative active release for a stale base",
    async ({ ingressRelease }) => {
      const t = convexTest(schema, convexModules);
      await t.mutation((ctx) => insertActiveRelease(ctx, "release-active"));

      const response = await sendPublication(t, {
        operation: "stageRelease",
        release: ingressRelease,
        rendererManifest: TEST_PROOF_RENDERER,
      });
      expect(response).toMatchObject({
        failure: {
          activeReleaseId: "release-active",
          code: "CONTENT_RELEASE_STALE_BASE",
          kind: "stale-base",
        },
        ok: false,
      });
    }
  );

  itWithIngressFixture(
    "fails closed when durable current state violates the contract",
    async ({ ingressRelease }) => {
      const t = convexTest(schema, convexModules);
      await t.mutation((ctx) =>
        ctx.db.insert("contentState", {
          activeReleaseId: "",
          articleSlot: "blue",
          key: "primary",
          materialSlot: "blue",
          nextSequence: 1,
          searchSlot: "blue",
          updatedAt: 1,
        })
      );

      const response = await sendPublication(t, {
        operation: "stageRelease",
        release: ingressRelease,
        rendererManifest: TEST_PROOF_RENDERER,
      });
      expect(response).toMatchObject({
        failure: { code: "CONTENT_RELEASE_INTEGRITY", kind: "rejected" },
        ok: false,
      });
    }
  );

  it("rejects tampered active release and renderer recovery bytes", async () => {
    for (const corruption of ["release", "renderer"] as const) {
      const t = convexTest(schema, convexModules);
      const manifestHash = await t.mutation(async (ctx) => {
        const activeHash = await insertActiveRelease(ctx, "release-active");
        const active = await ctx.db.query("contentReleases").unique();
        if (!active) {
          throw new Error("Expected completed active release.");
        }
        if (corruption === "renderer") {
          await ctx.db.patch("contentReleases", active._id, {
            rendererJson: Schema.encodeSync(RendererJsonSchema)(
              testProofRenderer("h1")
            ),
          });
          return activeHash;
        }
        const parsed = Schema.decodeSync(ReleaseJsonSchema)(active.releaseJson);
        const signature = Ed25519SignatureSchema.make(
          `${parsed.signature.startsWith("A") ? "B" : "A"}${parsed.signature.slice(1)}`
        );
        await ctx.db.patch("contentReleases", active._id, {
          releaseJson: Schema.encodeSync(ReleaseJsonSchema)({
            ...parsed,
            signature,
          }),
        });
        return activeHash;
      });

      const response = await sendPublication(t, { operation: "current" });
      const status = await sendPublication(t, {
        manifestHash,
        operation: "status",
        releaseId: "release-active",
      });
      for (const result of [response, status]) {
        expect(result).toMatchObject({
          failure: { code: "CONTENT_RELEASE_INTEGRITY", kind: "rejected" },
          ok: false,
        });
      }
    }
  });

  it("rejects a stored row with a different signed release identity", async () => {
    const t = convexTest(schema, convexModules);
    await t.mutation((ctx) =>
      insertActiveRelease(ctx, "release-active", "release-signed")
    );

    const response = await sendPublication(t, {
      activeManifestHash: await t.run(async (ctx) => {
        const state = await ctx.db.query("contentState").unique();
        return state?.activeManifestHash ?? "";
      }),
      activeReleaseId: "release-active",
      cursor: null,
      family: "material",
      limit: 10,
      operation: "headPage",
    });
    expect(response).toMatchObject({
      failure: { code: "CONTENT_RELEASE_INTEGRITY", kind: "rejected" },
      ok: false,
    });
  });

  it("runs the internal action boundary through the trusted registry", async () => {
    const t = convexTest(schema, convexModules);
    const result = await t.action(
      internal.contentRelease.ingress.dispatch.dispatch,
      { byteLength: 2, source: "{}" }
    );
    expect(result.status).toBe(400);
  });

  it("reads the current signed publication", async () => {
    const t = convexTest(schema, convexModules);
    await t.mutation((ctx) => insertActiveRelease(ctx, "active-release"));

    await expect(
      sendPublication(t, { operation: "current" })
    ).resolves.toMatchObject({
      ok: true,
      value: {
        active: {
          release: {
            manifest: { releaseId: "active-release" },
          },
        },
      },
    });
  });

  it.effect("sanitizes a non-stale domain rejection", () =>
    Effect.gen(function* () {
      const { ingressItem, ingressRelease } = yield* makeIngressFixture();
      yield* Effect.promise(async () => {
        const t = convexTest(schema, convexModules);
        const response = await sendPublication(t, {
          batchIndex: 0,
          items: [ingressItem],
          operation: "stageItemBatch",
          releaseId: ingressReleaseId,
        });
        expect(response).toMatchObject({
          failure: { code: "CONTENT_RELEASE_MISSING", kind: "rejected" },
          ok: false,
        });

        const missing = await sendPublication(t, {
          manifestHash: ingressRelease.manifestHash,
          operation: "status",
          releaseId: "release-missing",
        });
        expect(missing).toMatchObject({
          ok: true,
          value: { phase: "missing", releaseId: "release-missing" },
        });
      });
    })
  );
});
