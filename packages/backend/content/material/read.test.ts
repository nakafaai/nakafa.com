import { DatabaseReader as ConfectDatabaseReader } from "@confect/server";
import { mutationLayer } from "@confect/server/RegisteredConvexFunction";
import { assert, describe, expect, it } from "@effect/vitest";
import {
  canonicalizeMaterialProjection,
  MaterialLessonProjectionSchema,
} from "@nakafa/aksara-contracts/projection/material";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { convexModules } from "@repo/backend/confect/test.setup";
import { materialLayer } from "@repo/backend/content/material/confect";
import { readMaterialModel } from "@repo/backend/content/material/read";
import { api } from "@repo/backend/convex/_generated/api";
import type {
  MutationCtx,
  QueryCtx,
} from "@repo/backend/convex/_generated/server";
import schema from "@repo/backend/convex/schema";
import { composeTestDelivery } from "@repo/backend/test/content/delivery";
import { makeMaterialProjection } from "@repo/backend/test/content/material";
import { TEST_ARTICLE_PROJECTION_JSON } from "@repo/backend/test/content/runtime";
import { activateMaterialCatalog } from "@repo/backend/test/material/catalog";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Layer, Schema } from "effect";

// Strict decoding rejects undeclared keys instead of stripping them.
const decodeProjection = Schema.decodeUnknownSync(
  Schema.fromJsonString(MaterialLessonProjectionSchema),
  { onExcessProperty: "error" }
);

/** Builds the activation of the signed material catalog for one mutation. */
const activateCatalog = (
  ctx: MutationCtx,
  projections?: Parameters<typeof activateMaterialCatalog>[0]
) =>
  activateMaterialCatalog(projections).pipe(
    Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
  );

/** Builds one material model read through the production layers for a query. */
const readModel = (
  ctx: QueryCtx,
  appLocale: Parameters<typeof readMaterialModel>[0],
  publicPath: string
) =>
  readMaterialModel(appLocale, publicPath).pipe(
    Effect.provide(
      Layer.provideMerge(
        materialLayer,
        ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
      )
    )
  );

describe("contentRelease/material/model", () => {
  it.effect(
    "delivers coherent lesson metadata and the head of its signed public body",
    () =>
      Effect.gen(function* () {
        const services = yield* Effect.context<never>();
        const target = convexTest(schema, convexModules);
        yield* Effect.promise(() =>
          target.mutation((ctx) =>
            Effect.runPromiseWith(services)(activateCatalog(ctx))
          )
        );
        const projection = makeMaterialProjection("en", 1);
        const result = yield* Effect.promise(() =>
          target.query(api.contentRelease.material.lesson, {
            appLocale: "en",
            publicPath: projection.publicPath,
          })
        );
        assert(
          result.delivery && result.model.projectionJson,
          "Expected the lesson's public head."
        );
        const head = result.delivery;
        const frame = yield* Effect.promise(() =>
          target.query(api.contentRelease.runtime.active.frame, {})
        );
        const artifact = yield* Effect.promise(() =>
          target.query(api.contentRelease.runtime.active.artifact, {
            appLocale: "en",
            artifactHash: head.artifactHash,
            family: "material",
            publicPath: projection.publicPath,
          })
        );
        assert(frame && artifact, "Expected the frame and the artifact.");
        const runtime = yield* composeTestDelivery(
          frame,
          head,
          artifact.artifactJson,
          result.model.projectionJson
        );
        expect(runtime.activeReleaseId).toBe(result.model.activeReleaseId);
        expect(runtime.artifact.artifactHash).toBe(head.artifactHash);
        expect(runtime.projection).toEqual(
          decodeProjection(result.model.projectionJson)
        );
        const missing = yield* Effect.promise(() =>
          target.query(api.contentRelease.material.lesson, {
            appLocale: "en",
            publicPath: "materials/missing",
          })
        );
        expect(missing.model.projectionJson).toBeNull();
        expect(missing.delivery).toBeNull();
      })
  );
  it("fails closed before signed material publication", async () => {
    const target = convexTest(schema, convexModules);
    await expect(
      target.query((ctx) =>
        Effect.runPromise(readModel(ctx, "en", "subjects/test/missing"))
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_MISSING",
    });
  });
  it("returns the route, locale counterparts, and ordered siblings", async () => {
    const target = convexTest(schema, convexModules);
    const requested = makeMaterialProjection("en", 1);
    await target.mutation((ctx) => Effect.runPromise(activateCatalog(ctx)));
    const result = await target.query((ctx) =>
      Effect.runPromise(
        readModel(ctx, requested.appLocale, requested.publicPath)
      )
    );
    expect(result).toMatchObject({
      activeManifestHash: expect.any(String),
      activeReleaseId: expect.any(String),
      rendererDomain: "mathematics",
      sourceRevision: "a".repeat(40),
    });
    expect(decodeProjection(result.projectionJson ?? "")).toEqual(requested);
    expect(
      Arr.map(result.alternateJson, (value) => decodeProjection(value))
    ).toMatchObject([
      {
        appLocale: "en",
        order: 1,
      },
      {
        appLocale: "id",
        order: 1,
      },
      {
        appLocale: "de",
        order: 1,
      },
      {
        appLocale: "ms",
        order: 1,
      },
    ]);
    expect(
      Arr.map(result.siblingJson, (value) => decodeProjection(value))
    ).toMatchObject([
      {
        appLocale: "en",
        order: 1,
      },
      {
        appLocale: "en",
        order: 2,
      },
    ]);
  });
  it("uses the queries of four alternates and one sibling", async () => {
    const target = convexTest(schema, convexModules);
    const projections = Arr.map(
      ["en", "id", "de", "ms"] as const,
      (appLocale) => makeMaterialProjection(appLocale, 1)
    );
    const requested = projections[0];
    await target.mutation((ctx) =>
      Effect.runPromise(activateCatalog(ctx, projections))
    );
    const { metrics, result } = await target.query(async (ctx) => {
      const material = await Effect.runPromise(
        readModel(ctx, requested.appLocale, requested.publicPath)
      );
      return {
        metrics: await ctx.meta.getTransactionMetrics(),
        result: material,
      };
    });
    expect(result.alternateJson).toHaveLength(4);
    expect(result.siblingJson).toHaveLength(1);
    expect(metrics.databaseQueries.used).toBe(15);
  });
  it.each([
    [
      "requested publicPath",
      makeMaterialProjection("en", 1),
      {
        publicPath: "subjects/test/functions/corrupted-section",
      },
    ],
    [
      "requested releaseId",
      makeMaterialProjection("en", 1),
      {
        releaseId: "stale-release",
      },
    ],
    [
      "requested sequence",
      makeMaterialProjection("en", 1),
      {
        sequence: 0,
      },
    ],
    [
      "locale counterpart",
      makeMaterialProjection("id", 1),
      {
        releaseId: "stale-release",
        sequence: 0,
      },
    ],
    [
      "sibling",
      makeMaterialProjection("en", 2),
      {
        releaseId: "stale-release",
        sequence: 0,
      },
    ],
  ])("rejects a corrupted %s row", async (_label, stale, patch) => {
    const target = convexTest(schema, convexModules);
    const requested = makeMaterialProjection("en", 1);
    await target.mutation((ctx) => Effect.runPromise(activateCatalog(ctx)));
    await target.mutation(async (ctx) => {
      const row = await ctx.db
        .query("materialCatalog")
        .withIndex("by_slot_and_appLocale_and_publicPath", (index) =>
          index
            .eq("slot", "blue")
            .eq("appLocale", stale.appLocale)
            .eq("publicPath", stale.publicPath)
        )
        .unique();
      if (!row) {
        throw new Error("Expected one related material row.");
      }
      await ctx.db.patch("materialCatalog", row._id, patch);
    });
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, requested.appLocale, requested.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
  });
  it("rejects a published route whose catalog row was removed", async () => {
    const target = convexTest(schema, convexModules);
    const requested = makeMaterialProjection("en", 1);
    await target.mutation((ctx) => Effect.runPromise(activateCatalog(ctx)));
    await target.mutation(async (ctx) => {
      const row = await ctx.db
        .query("materialCatalog")
        .withIndex("by_slot_and_appLocale_and_publicPath", (index) =>
          index
            .eq("slot", "blue")
            .eq("appLocale", requested.appLocale)
            .eq("publicPath", requested.publicPath)
        )
        .unique();
      if (!row) {
        throw new Error("Expected one current material row.");
      }
      await ctx.db.delete("materialCatalog", row._id);
    });
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, requested.appLocale, requested.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
  });
  it("returns a missing route inside the current signed family", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) => Effect.runPromise(activateCatalog(ctx)));
    await expect(
      target.query((ctx) =>
        Effect.runPromise(readModel(ctx, "en", "subjects/test/missing"))
      )
    ).resolves.toMatchObject({
      projectionJson: null,
      sourceRevision: "a".repeat(40),
    });
  });
  it("rejects a material whose locale counterpart is missing", async () => {
    const target = convexTest(schema, convexModules);
    const projection = makeMaterialProjection("en", 1);
    await target.mutation((ctx) =>
      Effect.runPromise(activateCatalog(ctx, [projection]))
    );
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, projection.appLocale, projection.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
  });
  it("rejects non-material and mismatched catalog projections", async () => {
    const target = convexTest(schema, convexModules);
    const requested = makeMaterialProjection("en", 1);
    await target.mutation((ctx) => Effect.runPromise(activateCatalog(ctx)));
    await target.mutation(async (ctx) => {
      const row = await ctx.db
        .query("materialCatalog")
        .withIndex("by_slot_and_appLocale_and_publicPath", (index) =>
          index
            .eq("slot", "blue")
            .eq("appLocale", requested.appLocale)
            .eq("publicPath", requested.publicPath)
        )
        .unique();
      if (!row) {
        throw new Error("Expected one current material row.");
      }
      await ctx.db.patch("materialCatalog", row._id, {
        projectionJson: TEST_ARTICLE_PROJECTION_JSON,
      });
    });
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, requested.appLocale, requested.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
    await target.mutation(async (ctx) => {
      const row = await ctx.db
        .query("materialCatalog")
        .withIndex("by_slot_and_appLocale_and_publicPath", (index) =>
          index
            .eq("slot", "blue")
            .eq("appLocale", requested.appLocale)
            .eq("publicPath", requested.publicPath)
        )
        .unique();
      if (!row) {
        throw new Error("Expected one current material row.");
      }
      await ctx.db.patch("materialCatalog", row._id, {
        projectionJson: canonicalizeMaterialProjection(requested),
        sourcePath: "packages/corpus/material/lesson/test/other/en.mdx",
      });
    });
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, requested.appLocale, requested.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
  });
  it("rejects siblings that claim different parents for one material key", async () => {
    const target = convexTest(schema, convexModules);
    const requested = makeMaterialProjection("en", 1);
    const other = makeMaterialProjection("en", 2);
    const conflicting = Schema.decodeSync(MaterialLessonProjectionSchema)({
      ...other,
      parentPath: "subjects/test/other-topic",
      publicPath: "subjects/test/other-topic/section-2",
    });
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateCatalog(ctx, [
          requested,
          conflicting,
          makeMaterialProjection("id", 1),
          makeMaterialProjection("de", 1),
          makeMaterialProjection("ms", 1),
        ])
      )
    );
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, requested.appLocale, requested.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
  });
  it("rejects a material group beyond the bounded read contract", async () => {
    const target = convexTest(schema, convexModules);
    const requested = makeMaterialProjection("en", 1);
    await target.mutation((ctx) => Effect.runPromise(activateCatalog(ctx)));
    await target.mutation(async (ctx) => {
      for (let order = 3; order <= 101; order += 1) {
        const projection = makeMaterialProjection("en", order);
        await ctx.db.insert("materialCatalog", {
          assetId: projection.graph.assetId,
          bucket: "abc",
          contentKey: projection.contentKey,
          datePublished: projection.metadata.datePublished,
          appLocale: projection.appLocale,
          materialKey: projection.materialKey,
          order: projection.order,
          parentPath: projection.parentPath,
          projectionHash: "not-read",
          projectionJson: "{}",
          publicPath: projection.publicPath,
          releaseId: "not-read",
          rendererDomain: "mathematics",
          sequence: 1,
          sourcePath: "not-read",
          slot: "blue",
          topicAssetId: projection.graph.assetId,
        });
      }
    });
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readModel(ctx, requested.appLocale, requested.publicPath)
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_LIMIT",
    });
  });
});
