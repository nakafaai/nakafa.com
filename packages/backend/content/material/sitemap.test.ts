import {
  DatabaseReader as ConfectDatabaseReader,
  RegisteredConvexFunction,
} from "@confect/server";
import { assert, describe, expect, it } from "@effect/vitest";
import { ACTIVE_APP_LOCALE_CODES } from "@nakafa/aksara-contracts/locale";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { CONTENT_BUCKET_LIMIT } from "@repo/backend/confect/contentRelease/bucket";
import { MATERIAL_SITEMAP_BUCKET_LIMIT } from "@repo/backend/confect/contentRelease/material/limits";
import { convexModules } from "@repo/backend/confect/test.setup";
import { materialLayer } from "@repo/backend/content/material/confect";
import {
  readMaterialBuckets,
  readMaterialSitemap,
} from "@repo/backend/content/material/sitemap";
import { api } from "@repo/backend/convex/_generated/api";
import schema from "@repo/backend/convex/schema";
import { makeMaterialProjection } from "@repo/backend/test/content/material";
import {
  activateMaterialCatalog,
  MATERIAL_IDENTITY,
} from "@repo/backend/test/material/catalog";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Layer } from "effect";

describe("contentRelease/material/sitemap", () => {
  it("batches sitemap buckets without repeating publication reads", async () => {
    const target = convexTest(schema, convexModules);
    await target.mutation((ctx) =>
      Effect.runPromise(
        activateMaterialCatalog(
          Array.from(
            {
              length: 10,
            },
            (_, index) => makeMaterialProjection("en", index + 1)
          ),
          ["en"]
        ).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    );
    const inventory = await target.query(
      api.contentRelease.material.sitemapBuckets,
      {
        appLocale: "en",
      }
    );
    const buckets = Arr.take(inventory.buckets, MATERIAL_SITEMAP_BUCKET_LIMIT);
    assert(buckets.length === MATERIAL_SITEMAP_BUCKET_LIMIT);
    const previous = await Promise.all(
      Arr.map(buckets, (bucket) =>
        target.query(async (ctx) => {
          const page = await Effect.runPromise(
            readMaterialSitemap("en", [bucket]).pipe(
              Effect.provide(
                Layer.provideMerge(
                  materialLayer,
                  ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
                )
              )
            )
          );
          return {
            page,
            metrics: await ctx.meta.getTransactionMetrics(),
          };
        })
      )
    );
    const current = await target.query(async (ctx) => {
      const page = await Effect.runPromise(
        readMaterialSitemap("en", buckets).pipe(
          Effect.provide(
            Layer.provideMerge(
              materialLayer,
              ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
            )
          )
        )
      );
      return {
        page,
        metrics: await ctx.meta.getTransactionMetrics(),
      };
    });
    expect(current.page?.routes).toEqual(
      Arr.flatMap(previous, ({ page }) => page?.routes ?? [])
    );
    expect(current.metrics.databaseQueries.used).toBe(2 + 2 * buckets.length);
    expect(current.metrics.bytesRead.used).toBeLessThan(
      Arr.reduce(
        previous,
        0,
        (sum, { metrics }) => sum + metrics.bytesRead.used
      )
    );
    await expect(
      target.query(api.contentRelease.material.sitemapPage, {
        appLocale: "en",
        bucket: buckets,
      })
    ).resolves.toEqual(current.page);
  });
  it.each([
    [],
    ["abc", "abc"],
    ["invalid"],
    Array.from(
      {
        length: MATERIAL_SITEMAP_BUCKET_LIMIT + 1,
      },
      (_, index) => index.toString(16).padStart(3, "0")
    ),
  ])(
    "rejects an invalid batch before reading its catalog: %j",
    async (...buckets) => {
      const target = convexTest(schema, convexModules);
      await expect(
        target.query(api.contentRelease.material.sitemapPage, {
          appLocale: "en",
          bucket: buckets,
        })
      ).rejects.toMatchObject({
        data: {
          code: "CONTENT_RELEASE_LIMIT",
        },
      });
    }
  );
  it("fails closed when any requested batch member is missing", async () => {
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
    const inventory = await target.query(
      api.contentRelease.material.sitemapBuckets,
      {
        appLocale: "en",
      }
    );
    const bucket = inventory.buckets[0];
    assert(bucket && bucket !== "fff");
    await expect(
      target.query(api.contentRelease.material.sitemapPage, {
        appLocale: "en",
        bucket: [bucket, "fff"],
      })
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_INTEGRITY",
      },
    });
  });
  it.effect("rejects an index larger than the complete partition space", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const target = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        target.mutation((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            activateMaterialCatalog().pipe(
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
      yield* Effect.promise(() =>
        target.mutation(async (ctx) => {
          for (let index = 0; index <= CONTENT_BUCKET_LIMIT; index += 1) {
            await ctx.db.insert("materialBuckets", {
              appLocale: "en",
              bucket: "aaa",
              count: 1,
              slot: "blue",
            });
          }
        })
      );
      yield* Effect.promise(() =>
        expect(
          target.query((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              readMaterialBuckets("en").pipe(
                Effect.provide(
                  Layer.provideMerge(
                    materialLayer,
                    ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
                  )
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_INTEGRITY",
        })
      );
    })
  );
  it("returns empty discovery before signed ownership", async () => {
    const target = convexTest(schema, convexModules);
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readMaterialBuckets("en").pipe(
            Effect.provide(
              Layer.provideMerge(
                materialLayer,
                ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
              )
            )
          )
        )
      )
    ).resolves.toEqual({
      activeReleaseId: null,
      buckets: [],
      managed: false,
      materialCount: 0,
    });
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readMaterialSitemap("en", ["abc"]).pipe(
            Effect.provide(
              Layer.provideMerge(
                materialLayer,
                ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
              )
            )
          )
        )
      )
    ).resolves.toBeNull();
  });
  it.each(ACTIVE_APP_LOCALE_CODES)(
    "lists and reads complete %s material partitions",
    async (appLocale) => {
      const target = convexTest(schema, convexModules);
      const first = makeMaterialProjection(appLocale, 1);
      const second = makeMaterialProjection(appLocale, 2);
      await target.mutation((ctx) =>
        Effect.runPromise(
          activateMaterialCatalog([first, second]).pipe(
            Effect.provide(
              RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                tableNames,
                ctx
              )
            )
          )
        )
      );
      const result = await target.query((ctx) =>
        Effect.runPromise(
          readMaterialBuckets(appLocale).pipe(
            Effect.provide(
              Layer.provideMerge(
                materialLayer,
                ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
              )
            )
          )
        )
      );
      expect(result).toMatchObject({
        activeReleaseId: MATERIAL_IDENTITY.releaseId,
        managed: true,
        materialCount: 2,
      });
      expect(result.buckets.length).toBeGreaterThan(0);
      const pages = await Promise.all(
        Arr.map(result.buckets, (bucket) =>
          target.query((ctx) =>
            Effect.runPromise(
              readMaterialSitemap(appLocale, [bucket]).pipe(
                Effect.provide(
                  Layer.provideMerge(
                    materialLayer,
                    ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
                  )
                )
              )
            )
          )
        )
      );
      expect(Arr.flatMap(pages, (page) => page?.routes ?? [])).toEqual(
        expect.arrayContaining([
          {
            contentKey: first.contentKey,
            lastModified: "2026-07-24",
            publicPath: first.publicPath,
          },
          {
            contentKey: second.contentKey,
            lastModified: "2026-07-24",
            publicPath: second.publicPath,
          },
        ])
      );
    }
  );
  it("rejects malformed stored partition metadata", async () => {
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
    await target.mutation((ctx) =>
      ctx.db.insert("materialBuckets", {
        bucket: "invalid",
        count: 0,
        appLocale: "en",
        slot: "blue",
      })
    );
    await expect(
      target.query((ctx) =>
        Effect.runPromise(
          readMaterialBuckets("en").pipe(
            Effect.provide(
              Layer.provideMerge(
                materialLayer,
                ConfectDatabaseReader.layer<typeof confectSchema>(ctx.db)
              )
            )
          )
        )
      )
    ).rejects.toMatchObject({
      code: "CONTENT_RELEASE_INTEGRITY",
    });
  });
});
