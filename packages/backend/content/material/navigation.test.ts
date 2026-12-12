import {
  DatabaseReader as ConfectDatabaseReader,
  RegisteredConvexFunction,
} from "@confect/server";
import { assert, describe, expect, it } from "@effect/vitest";
import { ACTIVE_APP_LOCALE_CODES } from "@nakafa/aksara-contracts/locale";
import { canonicalizeMaterialProjection } from "@nakafa/aksara-contracts/projection/material";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { convexModules } from "@repo/backend/confect/test.setup";
import { materialLayer } from "@repo/backend/content/material/confect";
import { readMaterialNavigation } from "@repo/backend/content/material/navigation";
import { readMaterialLesson } from "@repo/backend/content/material/read";
import { api } from "@repo/backend/convex/_generated/api";
import schema from "@repo/backend/convex/schema";
import { makeMaterialProjection } from "@repo/backend/test/content/material";
import {
  insertTestState,
  insertZeroRelease,
} from "@repo/backend/test/content/state";
import {
  activateMaterialCatalog,
  advanceMaterialCatalog,
  MATERIAL_IDENTITY,
} from "@repo/backend/test/material/catalog";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Layer } from "effect";

describe("material navigation reuse", () => {
  it.each([2, 10])(
    "keeps lesson reads constant for %i authenticated siblings",
    async (siblingCount) => {
      const target = convexTest(schema, convexModules);
      const projections = Arr.flatMap(ACTIVE_APP_LOCALE_CODES, (appLocale) =>
        Array.from(
          {
            length: siblingCount,
          },
          (_, index) => makeMaterialProjection(appLocale, index + 1)
        )
      );
      await target.mutation((ctx) =>
        Effect.runPromise(
          activateMaterialCatalog(projections).pipe(
            Effect.provide(
              RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                tableNames,
                ctx
              )
            )
          )
        )
      );
      const requested = makeMaterialProjection("en", 1);
      const current = await target.query(async (ctx) => {
        const result = await Effect.runPromise(
          readMaterialLesson("en", requested.publicPath).pipe(
            Effect.provide(
              Layer.provideMerge(
                materialLayer,
                ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
              )
            )
          )
        );
        return {
          result,
          metrics: await ctx.meta.getTransactionMetrics(),
        };
      });
      const group = await target.query(async (ctx) => {
        const result = await Effect.runPromise(
          readMaterialNavigation(
            "en",
            requested.materialKey,
            MATERIAL_IDENTITY.releaseId
          ).pipe(
            Effect.provide(
              Layer.provideMerge(
                materialLayer,
                ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
              )
            )
          )
        );
        return {
          result,
          metrics: await ctx.meta.getTransactionMetrics(),
        };
      });
      const navigation = group.result;
      expect(current.result.model.projectionJson).toBe(
        canonicalizeMaterialProjection(requested)
      );
      expect(navigation.siblingJson).toEqual(
        Arr.map(
          Arr.filter(
            projections,
            (projection) => projection.appLocale === "en"
          ),
          canonicalizeMaterialProjection
        )
      );
      // The lesson names its body's head; the artifact is read by its hash apart.
      expect(current.metrics.databaseQueries.used).toBe(14);
      expect(group.metrics.databaseQueries.used).toBe(3 + 2 * siblingCount);
      const other = await target.query(api.contentRelease.material.lesson, {
        appLocale: "en",
        publicPath: makeMaterialProjection("en", 2).publicPath,
      });
      expect(other.materialKey).toBe(current.result.materialKey);
      expect(other.model.activeReleaseId).toBe(navigation.activeReleaseId);
    }
  );
  it("returns an authenticated withdrawal without requesting a group", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog().pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    const result = await target.query(api.contentRelease.material.lesson, {
      appLocale: "en",
      publicPath: "subjects/test/missing",
    });
    expect(result).toMatchObject({
      delivery: null,
      materialKey: null,
    });
    expect(result.model.projectionJson).toBeNull();
  });
  it("rejects navigation from a different active publication", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog().pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    const args = {
      appLocale: "en" as const,
      expectedActiveReleaseId: MATERIAL_IDENTITY.releaseId,
      materialKey: makeMaterialProjection("en", 1).materialKey,
    };
    const before = await target.query(
      api.contentRelease.material.navigation,
      args
    );
    await target.mutation((ctx) =>
      Effect.runPromise(
        advanceMaterialCatalog().pipe(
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
      target.query(api.contentRelease.material.navigation, args)
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_STATE",
      },
    });
    const after = await target.query(api.contentRelease.material.navigation, {
      ...args,
      expectedActiveReleaseId: "release-next",
    });
    expect(after.siblingJson).toEqual(before.siblingJson);
    expect(after.activeReleaseId).not.toBe(before.activeReleaseId);
  });
  it("rejects missing groups and corrupted sibling provenance", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog().pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    const args = {
      appLocale: "en" as const,
      expectedActiveReleaseId: MATERIAL_IDENTITY.releaseId,
      materialKey: makeMaterialProjection("en", 1).materialKey,
    };
    await expect(
      target.query(api.contentRelease.material.navigation, {
        ...args,
        materialKey: "lesson.test.missing",
      })
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_MISSING",
      },
    });
    await target.mutation(async (ctx) => {
      const row = await ctx.db
        .query("materialCatalog")
        .withIndex("by_slot_and_appLocale_and_publicPath", (index) =>
          index
            .eq("slot", "blue")
            .eq("appLocale", "en")
            .eq("publicPath", makeMaterialProjection("en", 2).publicPath)
        )
        .unique();
      assert(row);
      await ctx.db.patch("materialCatalog", row._id, {
        releaseId: "corrupt",
      });
    });
    await expect(
      target.query(api.contentRelease.material.navigation, args)
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_INTEGRITY",
      },
    });
  });
  it("rejects a release that does not own material navigation", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation(async (ctx) => {
      await insertZeroRelease(ctx, {
        ...MATERIAL_IDENTITY,
        ownership: {
          base: [],
          result: [],
        },
        role: "candidate",
        status: "completed",
      });
      await insertTestState(ctx, {
        active: MATERIAL_IDENTITY,
        nextSequence: 2,
      });
    });
    await expect(
      target.query(api.contentRelease.material.navigation, {
        appLocale: "en",
        expectedActiveReleaseId: MATERIAL_IDENTITY.releaseId,
        materialKey: "lesson.test.functions",
      })
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_MISSING",
      },
    });
  });
});
