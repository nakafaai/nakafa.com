import { RegisteredFunction } from "@confect/server";
import type { ContentDeliveryClass } from "@nakafa/aksara-contracts/delivery";
import type confectSchema from "@repo/backend/confect/_generated/schema";
// @vitest-environment node

import { afterEach, describe, expect, it } from "@effect/vitest";
import {
  MAX_PUBLIC_RUNTIME_REQUEST_BYTES,
  PublicContentRuntimeFoundSchema,
  PublicContentRuntimeRequestSchema,
} from "@nakafa/aksara-contracts/runtime/spec";
import { verifyContentRuntimeExchange } from "@nakafa/aksara-contracts/runtime/verify";
import { ContentVerificationKeyResolver } from "@nakafa/aksara-contracts/signature/spec";
import {
  decodeArtifactJson,
  decodeProjectionJson,
  decodeReleaseJson,
  decodeRendererJson,
} from "@repo/backend/confect/contentRelease/parse";
import { dispatchProgram } from "@repo/backend/confect/contentRelease/runtime/publication/dispatch";
import { createConvexTestWithAuth } from "@repo/backend/confect/test.helpers";
import { internal } from "@repo/backend/convex/_generated/api";
import {
  FUNCTION_MATERIAL_JSON,
  FUNCTION_MATERIAL_KEY,
  FUNCTION_MATERIAL_PATH,
  FUNCTION_MATERIAL_SOURCE,
} from "@repo/backend/test/content/material";
import {
  TEST_PAGE_KEY,
  TEST_PAGE_PATH,
  TEST_PAGE_PROJECTION_JSON,
  TEST_PAGE_SOURCE,
} from "@repo/backend/test/content/page";
import { TEST_KEY_RESOLVER } from "@repo/backend/test/content/proof";
import { testTextHash } from "@repo/backend/test/content/release";
import {
  insertSignedRelease,
  publicRuntimeRequest,
  runtimeContentKey,
  TEST_ARTICLE_KEY,
  TEST_ARTICLE_PATH,
  TEST_ARTICLE_PROJECTION_JSON,
  TEST_ARTICLE_SOURCE,
} from "@repo/backend/test/content/runtime";
import { insertSignedHead } from "@repo/backend/test/runtime/head";
import { TEST_RUNTIME_PATH } from "@repo/backend/test/runtime/values";
import { Effect, Schema } from "effect";

type RuntimeTest = ReturnType<typeof createConvexTestWithAuth>;
type RuntimeAction = Pick<RuntimeTest, "action">;
const encodePublicRequestBody = Schema.encodeUnknownSync(
  Schema.fromJsonString(PublicContentRuntimeRequestSchema)
);
const decodeFoundBody = Schema.decodeSync(
  Schema.fromJsonString(PublicContentRuntimeFoundSchema)
);
/** Executes the public runtime transport program. */
function runDispatch(t: RuntimeAction, source: string) {
  const byteLength = new TextEncoder().encode(source).byteLength;
  return t.action((ctx) =>
    Effect.runPromise(
      dispatchProgram(source, byteLength).pipe(
        Effect.provide(
          RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
        )
      )
    )
  );
}
/** Seeds one active route for the requested stored delivery class. */
function seedSigned(t: RuntimeTest, delivery: ContentDeliveryClass) {
  return t.mutation(async (ctx) => {
    await insertSignedRelease(ctx);
    await insertSignedHead(ctx, delivery, runtimeContentKey(delivery));
  });
}
afterEach(() => vi.restoreAllMocks());
describe("contentRelease/runtime/publication/dispatch", () => {
  it.live(
    "returns one fully authenticated public artifact and exact absence",
    () =>
      Effect.gen(function* () {
        const t = createConvexTestWithAuth();
        yield* Effect.promise(() => seedSigned(t, "public"));
        const row = yield* Effect.promise(() =>
          t.query(internal.contentRelease.runtime.publication.internal.read, {
            appLocale: "en",
            publicPath: TEST_RUNTIME_PATH,
          })
        );
        if (!row) {
          return expect.fail("Expected one signed runtime row.");
        }
        const request = yield* Schema.decodeEffect(
          Schema.fromJsonString(PublicContentRuntimeRequestSchema)
        )(publicRuntimeRequest(), { onExcessProperty: "error" });
        const artifact = yield* decodeArtifactJson(row.artifactJson);
        const projection = yield* decodeProjectionJson(row.projectionJson);
        const release = yield* decodeReleaseJson(row.releaseJson);
        const rendererManifest = yield* decodeRendererJson(row.rendererJson);
        const verified = yield* verifyContentRuntimeExchange({
          rendererManifest,
          request,
          response: {
            activeManifestHash: row.activeManifestHash,
            activeReleaseId: row.activeReleaseId,
            artifact,
            delivery: row.delivery,
            kind: "found",
            projection,
            projectionHash: row.projectionHash,
            release,
            rendererManifest,
            sourcePath: row.sourcePath,
          },
        }).pipe(
          Effect.provideService(
            ContentVerificationKeyResolver,
            TEST_KEY_RESOLVER
          ),
          Effect.result
        );
        expect(verified).toMatchObject({
          _tag: "Success",
        });
        const found = yield* Effect.promise(() =>
          runDispatch(
            t,
            encodePublicRequestBody({
              delivery: "public",
              appLocale: "en",
              publicPath: TEST_RUNTIME_PATH,
            })
          )
        );
        const missing = yield* Effect.promise(() =>
          runDispatch(
            t,
            encodePublicRequestBody({
              delivery: "public",
              appLocale: "en",
              publicPath: "subjects/test/missing",
            })
          )
        );
        expect(found.status).toBe(200);
        expect(decodeFoundBody(found.body)).toMatchObject({
          artifact: {
            payload: {
              contentKey: runtimeContentKey("public"),
            },
          },
          delivery: "public",
          kind: "found",
          projection: {
            publicPath: TEST_RUNTIME_PATH,
          },
          sourcePath: `packages/corpus/${runtimeContentKey("public")}/en.mdx`,
        });
        expect(missing).toEqual({
          body: '{"kind":"missing"}',
          status: 404,
        });
      })
  );
  it("authenticates the real pair-grouped article source end to end", async () => {
    const t = createConvexTestWithAuth();
    await t.mutation(async (ctx) => {
      await insertSignedRelease(ctx);
      await insertSignedHead(ctx, "public", TEST_ARTICLE_KEY, {
        projectionJson: TEST_ARTICLE_PROJECTION_JSON,
        publicPath: TEST_ARTICLE_PATH,
        rendererDomain: "politics",
        sourcePath: TEST_ARTICLE_SOURCE,
      });
    });
    const found = await runDispatch(
      t,
      encodePublicRequestBody({
        delivery: "public",
        appLocale: "en",
        publicPath: TEST_ARTICLE_PATH,
      })
    );
    expect(found.status).toBe(200);
    expect(decodeFoundBody(found.body)).toMatchObject({
      artifact: {
        payload: {
          contentKey: TEST_ARTICLE_KEY,
          rendererDomain: "politics",
        },
      },
      delivery: "public",
      kind: "found",
      projection: {
        contentKey: TEST_ARTICLE_KEY,
        kind: "article",
        publicPath: TEST_ARTICLE_PATH,
      },
      sourcePath: TEST_ARTICLE_SOURCE,
    });
  });
  it("authenticates one signed public page end to end", async () => {
    const t = createConvexTestWithAuth();
    await t.mutation(async (ctx) => {
      await insertSignedRelease(ctx);
      await insertSignedHead(ctx, "public", TEST_PAGE_KEY, {
        projectionJson: TEST_PAGE_PROJECTION_JSON,
        publicPath: TEST_PAGE_PATH,
        rendererDomain: "site",
        sourcePath: TEST_PAGE_SOURCE,
      });
    });
    const request = {
      appLocale: "en",
      delivery: "public",
      publicPath: TEST_PAGE_PATH,
    } as const;
    const found = await runDispatch(t, encodePublicRequestBody(request));
    expect(found.status).toBe(200);
    const foundBody = decodeFoundBody(found.body);
    expect(foundBody).toMatchObject({
      artifact: {
        payload: {
          contentKey: TEST_PAGE_KEY,
          rendererDomain: "site",
        },
      },
      delivery: "public",
      kind: "found",
      projection: {
        contentKey: TEST_PAGE_KEY,
        kind: "public-page",
        publicPath: TEST_PAGE_PATH,
      },
      sourcePath: TEST_PAGE_SOURCE,
    });
  });
  it("authenticates the exact active canonical material", async () => {
    const t = createConvexTestWithAuth();
    await t.mutation(async (ctx) => {
      await insertSignedRelease(ctx);
      await insertSignedHead(ctx, "public", FUNCTION_MATERIAL_KEY, {
        projectionJson: FUNCTION_MATERIAL_JSON,
        publicPath: FUNCTION_MATERIAL_PATH,
        rendererDomain: "mathematics",
        sourcePath: FUNCTION_MATERIAL_SOURCE,
      });
    });
    const found = await runDispatch(
      t,
      encodePublicRequestBody({
        delivery: "public",
        appLocale: "en",
        publicPath: FUNCTION_MATERIAL_PATH,
      })
    );
    expect(found.status).toBe(200);
    const body = decodeFoundBody(found.body);
    expect(body).toMatchObject({
      artifact: {
        payload: {
          contentKey: FUNCTION_MATERIAL_KEY,
        },
      },
      kind: "found",
      projection: {
        contentKey: FUNCTION_MATERIAL_KEY,
        kind: "subject-lesson",
      },
      projectionHash: testTextHash(FUNCTION_MATERIAL_JSON),
      sourcePath: FUNCTION_MATERIAL_SOURCE,
    });
    expect(body.projection).toHaveProperty(
      "topicTitle",
      "Function Composition and Inverse Function"
    );
  });
  it("rejects malformed, mismatched, and oversized request bytes", async () => {
    const t = createConvexTestWithAuth();
    const source = encodePublicRequestBody({
      delivery: "public",
      appLocale: "en",
      publicPath: TEST_RUNTIME_PATH,
    });
    const mismatch = await t.action((ctx) =>
      Effect.runPromise(
        dispatchProgram(source, 1).pipe(
          Effect.provide(
            RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
          )
        )
      )
    );
    await expect(runDispatch(t, "{")).resolves.toMatchObject({
      status: 400,
    });
    expect(mismatch.status).toBe(400);
    await expect(
      runDispatch(t, "x".repeat(MAX_PUBLIC_RUNTIME_REQUEST_BYTES + 1))
    ).resolves.toMatchObject({
      status: 400,
    });
  });
  it("returns an internal failure when the runtime cannot hash a read row", async () => {
    const t = createConvexTestWithAuth();
    await seedSigned(t, "public");
    const source = encodePublicRequestBody({
      delivery: "public",
      appLocale: "en",
      publicPath: TEST_RUNTIME_PATH,
    });
    const result = await t.action(async (ctx) => {
      const row = await ctx.runQuery(
        internal.contentRelease.runtime.publication.internal.read,
        { appLocale: "en", publicPath: TEST_RUNTIME_PATH }
      );
      vi.spyOn(ctx, "runQuery").mockResolvedValueOnce(row);
      vi.spyOn(crypto.subtle, "digest").mockRejectedValueOnce(
        new Error("Hash service unavailable.")
      );
      return Effect.runPromise(
        dispatchProgram(
          source,
          new TextEncoder().encode(source).byteLength
        ).pipe(
          Effect.provide(
            RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
          )
        )
      );
    });
    expect(result).toEqual({
      body: '{"code":"CONTENT_RUNTIME_INTERNAL","kind":"failure"}',
      status: 500,
    });
  });
  it("fails closed when authenticated stored evidence is tampered", async () => {
    const t = createConvexTestWithAuth();
    await seedSigned(t, "public");
    await t.mutation(async (ctx) => {
      const head = await ctx.db.query("contentHeads").unique();
      if (!head) {
        return expect.fail("Expected one runtime head.");
      }
      await ctx.db.patch("contentHeads", head._id, {
        projectionHash: `sha256:${"f".repeat(64)}`,
      });
    });
    await expect(
      runDispatch(
        t,
        encodePublicRequestBody({
          delivery: "public",
          appLocale: "en",
          publicPath: TEST_RUNTIME_PATH,
        })
      )
    ).resolves.toEqual({
      body: '{"code":"CONTENT_RUNTIME_INTERNAL","kind":"failure"}',
      status: 500,
    });
  });
  it.each(["invalid", "rejected"])(
    "sanitizes a %s query response at the action boundary",
    async (failure) => {
      const t = createConvexTestWithAuth();
      const source = encodePublicRequestBody({
        delivery: "public",
        appLocale: "en",
        publicPath: TEST_RUNTIME_PATH,
      });
      const result = await t.action((ctx) => {
        const query = vi.spyOn(ctx, "runQuery");
        if (failure === "invalid") {
          query.mockResolvedValueOnce({
            private: "transport corruption",
          });
        } else {
          query.mockRejectedValueOnce(new Error("private transport failure"));
        }
        return Effect.runPromise(
          dispatchProgram(
            source,
            new TextEncoder().encode(source).byteLength
          ).pipe(
            Effect.provide(
              RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
            )
          )
        );
      });
      expect(result).toEqual({
        body: '{"code":"CONTENT_RUNTIME_INTERNAL","kind":"failure"}',
        status: 500,
      });
    }
  );
});
