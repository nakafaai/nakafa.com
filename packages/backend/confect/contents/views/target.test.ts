import {
  DatabaseReader as ConfectDatabaseReader,
  RegisteredConvexFunction,
} from "@confect/server";
import { describe, expect, it } from "@effect/vitest";
import {
  ContentKeySchema,
  PublicPathSchema,
} from "@nakafa/aksara-contracts/ids";
import {
  MaterialKeySchema,
  MaterialLessonProjectionSchema,
} from "@nakafa/aksara-contracts/projection/material";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import type {
  DurableMaterialTargetInput,
  IncomingContentViewTargetInput,
} from "@repo/backend/confect/contents/views/target";
import {
  decodeMaterialDomain,
  hydrateMaterialTarget,
  validateIncomingContentTarget,
} from "@repo/backend/confect/contents/views/target";
import { convexModules } from "@repo/backend/confect/test.setup";
import schema from "@repo/backend/convex/schema";
import {
  FUNCTION_MATERIAL,
  makeMaterialProjection,
  testMaterialGraph,
} from "@repo/backend/test/content/material";
import {
  insertRuntimeArticles,
  testArticleProjection,
} from "@repo/backend/test/content/runtime";
import { activateMaterialCatalog } from "@repo/backend/test/material/catalog";
import { insertRuntimeBinding } from "@repo/backend/test/runtime/head";
import type { TestConvex } from "convex-test";
import { convexTest } from "convex-test";
import { Effect } from "effect";

/** Runs one incoming-route validation through the production Effect boundary. */
function validateIncomingTarget(
  target: TestConvex<typeof schema>,
  input: IncomingContentViewTargetInput
) {
  return target.query((ctx) =>
    Effect.runPromise(
      validateIncomingContentTarget(input).pipe(
        Effect.provide(
          ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
        )
      )
    )
  );
}

/** Runs one durable material hydration through the production Effect boundary. */
function hydrateMaterial(
  target: TestConvex<typeof schema>,
  input: DurableMaterialTargetInput
) {
  return target.query((ctx) =>
    Effect.runPromise(
      hydrateMaterialTarget(input).pipe(
        Effect.provide(
          ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
        )
      )
    )
  );
}
describe("contents/views/target", () => {
  it.live(
    "fails with the typed view error for an invalid material domain",
    () =>
      Effect.gen(function* () {
        expect(
          yield* Effect.flip(
            decodeMaterialDomain("lesson.Invalid.technical-topic")
          )
        ).toMatchObject({
          _tag: "ContentViewIoError",
          code: "CONTENT_VIEW_IO_FAILED",
        });
      })
  );
  it("fails closed before current signed ownership is available", async () => {
    const target = convexTest(schema, convexModules);
    await expect(
      validateIncomingTarget(target, {
        contentId: "asset:en:article:politics:missing",
        locale: "en",
        publicPath: "articles/politics/missing",
        section: "articles",
      })
    ).rejects.toMatchObject({
      code: "CONTENT_VIEW_IO_FAILED",
    });
    await expect(
      validateIncomingTarget(target, {
        contentId: "asset:en:material:mathematics:missing",
        locale: "en",
        publicPath: "subjects/mathematics/missing",
        section: "material",
      })
    ).rejects.toMatchObject({
      code: "CONTENT_VIEW_IO_FAILED",
    });
  });
  it("resolves active materials by signed path and stable asset identity", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog([FUNCTION_MATERIAL]).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    const result = await validateIncomingTarget(target, {
      contentId: FUNCTION_MATERIAL.graph.assetId,
      locale: "en",
      publicPath: FUNCTION_MATERIAL.publicPath,
      section: "material",
    });
    expect(result).toMatchObject({
      contentKey: FUNCTION_MATERIAL.contentKey,
      content_id: FUNCTION_MATERIAL.graph.assetId,
      materialDomain: "mathematics",
      materialKey: FUNCTION_MATERIAL.materialKey,
      route: FUNCTION_MATERIAL.publicPath,
      section: "material",
      sourcePath: expect.stringContaining(FUNCTION_MATERIAL.contentKey),
    });
  });
  it("rejects a durable material read without active signed ownership", async () => {
    const target = convexTest(schema, convexModules);
    await expect(
      hydrateMaterial(target, { contentId: "missing-asset", locale: "en" })
    ).rejects.toMatchObject({
      code: "CONTENT_VIEW_IO_FAILED",
    });
  });
  it("returns null when durable content no longer has an active catalog row", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog([FUNCTION_MATERIAL]).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    await expect(
      hydrateMaterial(target, { contentId: "retired-material", locale: "en" })
    ).resolves.toBeNull();
  });
  it("returns null when an article binding outlives its catalog row", async () => {
    const target = convexTest(schema, convexModules);
    const article = testArticleProjection(0);
    await target.mutation(async (ctx) => {
      await insertRuntimeArticles(ctx, 1);
      const row = await ctx.db.query("articleCatalog").unique();
      if (!row) {
        expect.fail("Expected the current article catalog row.");
      }
      await ctx.db.delete("articleCatalog", row._id);
    });
    await expect(
      validateIncomingTarget(target, {
        contentId: article.graph.assetId,
        locale: "en",
        publicPath: article.publicPath,
        section: "articles",
      })
    ).resolves.toBeNull();
  });
  it("fails closed when a durable material catalog asset disagrees with its signed projection", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog([FUNCTION_MATERIAL]).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    await target.mutation(async (ctx) => {
      const row = await ctx.db.query("materialCatalog").unique();
      if (!row) {
        expect.fail("Expected the current material catalog row.");
      }
      await ctx.db.patch("materialCatalog", row._id, {
        assetId: "corrupted-asset",
      });
    });
    await expect(
      hydrateMaterial(target, { contentId: "corrupted-asset", locale: "en" })
    ).rejects.toMatchObject({
      code: "CONTENT_VIEW_IO_FAILED",
    });
  });
  it("returns null for missing or mismatched current material bindings", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog([FUNCTION_MATERIAL]).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    await expect(
      validateIncomingTarget(target, {
        contentId: `${FUNCTION_MATERIAL.graph.assetId}:stale`,
        locale: "en",
        publicPath: FUNCTION_MATERIAL.publicPath,
        section: "material",
      })
    ).resolves.toBeNull();
    await expect(
      validateIncomingTarget(target, {
        contentId: FUNCTION_MATERIAL.graph.assetId,
        locale: "en",
        publicPath: `${FUNCTION_MATERIAL.parentPath}/missing`,
        section: "material",
      })
    ).resolves.toBeNull();
  });
  it("hydrates a renamed material by asset ID while rejecting its stale incoming route", async () => {
    const target = convexTest(schema, convexModules);
    const current = MaterialLessonProjectionSchema.make({
      ...FUNCTION_MATERIAL,
      parentPath: PublicPathSchema.make(
        "subjects/mathematics/functions-and-relations"
      ),
      publicPath: PublicPathSchema.make(
        "subjects/mathematics/functions-and-relations/function-concept"
      ),
    });
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog([current]).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    await expect(
      hydrateMaterial(target, {
        contentId: FUNCTION_MATERIAL.graph.assetId,
        locale: "en",
      })
    ).resolves.toMatchObject({
      content_id: FUNCTION_MATERIAL.graph.assetId,
      route: current.publicPath,
      sourcePath: expect.stringContaining(FUNCTION_MATERIAL.contentKey),
    });
    await expect(
      validateIncomingTarget(target, {
        contentId: FUNCTION_MATERIAL.graph.assetId,
        locale: "en",
        publicPath: FUNCTION_MATERIAL.publicPath,
        section: "material",
      })
    ).resolves.toBeNull();
  });
  it("resolves active articles without legacy route rows", async () => {
    const target = convexTest(schema, convexModules);
    const projection = testArticleProjection(0);
    await target.mutation((ctx) =>
      insertRuntimeArticles(ctx, 1, () => projection)
    );
    await expect(
      validateIncomingTarget(target, {
        contentId: projection.graph.assetId,
        locale: "en",
        publicPath: projection.publicPath,
        section: "articles",
      })
    ).resolves.toMatchObject({
      contentKey: projection.contentKey,
      content_id: projection.graph.assetId,
      route: projection.publicPath,
      section: "articles",
      sourcePath: `packages/corpus/${projection.contentKey}/${projection.artifactLocale}.mdx`,
      title: projection.metadata.title,
    });
  });
  it("returns null for missing or mismatched current article bindings", async () => {
    const target = convexTest(schema, convexModules);
    const projection = testArticleProjection(0);
    await target.mutation((ctx) =>
      insertRuntimeArticles(ctx, 1, () => projection)
    );
    await expect(
      validateIncomingTarget(target, {
        contentId: `${projection.graph.assetId}:stale`,
        locale: "en",
        publicPath: projection.publicPath,
        section: "articles",
      })
    ).resolves.toBeNull();
    await expect(
      validateIncomingTarget(target, {
        contentId: projection.graph.assetId,
        locale: "en",
        publicPath: `${projection.parentPath}/missing`,
        section: "articles",
      })
    ).resolves.toBeNull();
    const aliasPath = PublicPathSchema.make("articles/politics/legacy-alias");
    await target.mutation((ctx) =>
      insertRuntimeBinding(ctx, projection.contentKey, {
        appLocale: projection.appLocale,
        publicPath: aliasPath,
      })
    );
    await expect(
      validateIncomingTarget(target, {
        contentId: projection.graph.assetId,
        locale: "en",
        publicPath: aliasPath,
        section: "articles",
      })
    ).resolves.toBeNull();
  });
  it("accepts a signed Aksara domain outside the presentation registry", async () => {
    const target = convexTest(schema, convexModules);
    const registered = makeMaterialProjection("en", 1);
    const projection = MaterialLessonProjectionSchema.make({
      ...registered,
      contentKey: ContentKeySchema.make(
        "material/lesson/test/technical-topic/section-1"
      ),
      graph: testMaterialGraph("technical-topic", "section-1"),
      materialKey: MaterialKeySchema.make("lesson.test.technical-topic"),
      parentPath: PublicPathSchema.make("subjects/test/technical-topic"),
      publicPath: PublicPathSchema.make(
        "subjects/test/technical-topic/section-1"
      ),
    });
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog([projection]).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    await expect(
      validateIncomingTarget(target, {
        contentId: projection.graph.assetId,
        locale: "en",
        publicPath: projection.publicPath,
        section: "material",
      })
    ).resolves.toMatchObject({
      contentKey: projection.contentKey,
      content_id: projection.graph.assetId,
      materialDomain: "test",
      materialKey: projection.materialKey,
      route: projection.publicPath,
      section: "material",
    });
  });
});
it("retains an article description in a signed view target", async () => {
  const target = convexTest(schema, convexModules);
  const projection = testArticleProjection(0);
  await target.mutation((ctx) =>
    insertRuntimeArticles(ctx, 1, () => ({
      ...projection,
      metadata: {
        ...projection.metadata,
        description: "Signed description",
      },
    }))
  );
  expect(
    await validateIncomingTarget(target, {
      contentId: projection.graph.assetId,
      locale: "en",
      publicPath: projection.publicPath,
      section: "articles",
    })
  ).toMatchObject({
    description: "Signed description",
  });
});
