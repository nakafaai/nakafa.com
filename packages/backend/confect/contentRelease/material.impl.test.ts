import { RegisteredConvexFunction } from "@confect/server";
import { describe, expect, it } from "@effect/vitest";
import {
  canonicalizeMaterialProjection,
  MaterialLessonProjectionSchema,
} from "@nakafa/aksara-contracts/projection/material";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { convexModules } from "@repo/backend/confect/test.setup";
import { api } from "@repo/backend/convex/_generated/api";
import schema from "@repo/backend/convex/schema";
import { makeMaterialProjection } from "@repo/backend/test/content/material";
import {
  activateMaterialCatalog,
  MATERIAL_IDENTITY,
} from "@repo/backend/test/material/catalog";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Schema } from "effect";

const publication = api.contentRelease.material.publication;
const decodeProjection = Schema.decodeUnknownSync(
  Schema.fromJsonString(MaterialLessonProjectionSchema)
);
describe("contentRelease/material", () => {
  it.effect(
    "returns the material's content key, path and date through discovery and sitemap queries",
    () =>
      Effect.gen(function* () {
        const runtimeServices = yield* Effect.context<never>();
        const t = convexTest(schema, convexModules);
        const source = makeMaterialProjection("en", 1);
        const dateModified = "2026-08-01";
        yield* Effect.promise(() =>
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              activateMaterialCatalog([
                {
                  ...source,
                  metadata: {
                    ...source.metadata,
                    dateModified,
                  },
                },
              ]).pipe(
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
        const material = api.contentRelease.material;
        const latest = yield* Effect.promise(() =>
          t.query(material.latest, {
            appLocale: "en",
            limit: 1,
          })
        );
        expect(latest.materials).toMatchObject([
          {
            dateModified,
            publicPath: source.publicPath,
          },
        ]);
        const buckets = yield* Effect.promise(() =>
          t.query(material.sitemapBuckets, {
            appLocale: "en",
          })
        );
        const results = yield* Effect.forEach(
          buckets.buckets,
          (bucket) =>
            Effect.all({
              bucket: Effect.promise(() =>
                t.query(material.bucket, { appLocale: "en", bucket })
              ),
              sitemap: Effect.promise(() =>
                t.query(material.sitemapPage, {
                  appLocale: "en",
                  bucket: [bucket],
                })
              ),
            }),
          { concurrency: "unbounded" }
        );
        expect(
          Arr.flatMap(results, ({ bucket }) => bucket.materials ?? [])
        ).toMatchObject([
          {
            dateModified,
            publicPath: source.publicPath,
          },
        ]);
        expect(
          Arr.flatMap(results, ({ sitemap }) => sitemap?.routes ?? [])
        ).toEqual([
          {
            contentKey: source.contentKey,
            lastModified: dateModified,
            publicPath: source.publicPath,
          },
        ]);
      })
  );
  it("fails closed before current signed ownership is available", async () => {
    const t = convexTest(schema, convexModules);
    await expect(
      t.query(publication, {
        appLocale: "en",
        publicPath: "subjects/mathematics/functions/concept",
      })
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_MISSING",
      },
    });
  });
  it("rejects a route reread after the active release changes", async () => {
    const t = convexTest(schema, convexModules);
    const material = makeMaterialProjection("en", 1);
    await expect(
      t.query(publication, {
        expectedActiveReleaseId: MATERIAL_IDENTITY.releaseId,
        appLocale: "en",
        publicPath: material.publicPath,
      })
    ).rejects.toMatchObject({
      data: {
        code: "CONTENT_RELEASE_STATE",
      },
    });
    await t.mutation((ctx) =>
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
    for (const expectedActiveReleaseId of [null, "another-release"]) {
      await expect(
        t.query(publication, {
          expectedActiveReleaseId,
          appLocale: "en",
          publicPath: material.publicPath,
        })
      ).rejects.toMatchObject({
        data: {
          code: "CONTENT_RELEASE_STATE",
        },
      });
    }
    await expect(
      t.query(publication, {
        expectedActiveReleaseId: MATERIAL_IDENTITY.releaseId,
        appLocale: "en",
        publicPath: material.publicPath,
      })
    ).resolves.toMatchObject({
      activeReleaseId: MATERIAL_IDENTITY.releaseId,
    });
  });
  it.each(["en", "id", "de", "ms"] as const)(
    "returns the %s current route across alternates and siblings",
    async (appLocale) => {
      const t = convexTest(schema, convexModules);
      const requested = makeMaterialProjection(appLocale, 1);
      await t.mutation((ctx) =>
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
      const result = await t.query(publication, {
        appLocale,
        publicPath: requested.publicPath,
      });
      expect(result.projectionJson).toBe(
        canonicalizeMaterialProjection(requested)
      );
      expect(result.alternateJson).toHaveLength(4);
      expect(result.siblingJson).toHaveLength(2);
      for (const source of [
        result.projectionJson ?? "{}",
        ...result.alternateJson,
        ...result.siblingJson,
      ]) {
        const projection = decodeProjection(source, {
          onExcessProperty: "error",
        });
        expect(projection.metadata).toHaveProperty("datePublished");
        expect(projection.metadata).not.toHaveProperty("date");
        expect(canonicalizeMaterialProjection(projection)).toBe(source);
      }
    }
  );
});
