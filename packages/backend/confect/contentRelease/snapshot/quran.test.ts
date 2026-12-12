import { RegisteredConvexFunction } from "@confect/server";
import { describe, expect, it } from "@effect/vitest";
import {
  PublicPathSchema,
  Sha256HashSchema,
} from "@nakafa/aksara-contracts/ids";
import { canonicalizeContentSnapshotRow } from "@nakafa/aksara-contracts/release/snapshot/data";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { QURAN_SEARCH_DOCUMENT_LIMIT } from "@repo/backend/confect/contentRelease/quran/limits";
import { convexModules } from "@repo/backend/confect/test.setup";
import schema from "@repo/backend/convex/schema";
import { makeQuranSearch, makeQuranSurah } from "@repo/backend/test/quran/rows";
import { makeQuranSnapshotRow } from "@repo/backend/test/quran/snapshot";
import { stageTestRow } from "@repo/backend/test/snapshot/stage";
import { convexTest } from "convex-test";
import { Effect } from "effect";

const snapshotId = Sha256HashSchema.make(`sha256:${"7".repeat(64)}`);
describe("contentRelease/snapshot/quran", () => {
  it.live("stores one snapshot-bound Quran row idempotently", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(snapshotId);
      const rowJson = canonicalizeContentSnapshotRow(source);
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).resolves.toBe(false)
      );
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).resolves.toBe(true)
      );
      yield* Effect.promise(() =>
        expect(
          t.run((ctx) => ctx.db.query("quranRows").unique())
        ).resolves.toMatchObject({
          appLocale: "en",
          identity: "search:en:1",
          kind: "quran-search",
          surahNumber: 1,
        })
      );
      yield* Effect.promise(() =>
        expect(
          t.run((ctx) => ctx.db.query("quranSearch").unique())
        ).resolves.toMatchObject({
          appLocale: "en",
          assetId: "asset:en:quran:quran-surah:1",
          identity: "search:en:1",
          text: "Technical search text",
          surahNumber: 1,
        })
      );
    })
  );
  it.live("rejects a row that collides with another row's identity", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(snapshotId);
      const rowJson = canonicalizeContentSnapshotRow(source);
      const collision = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        collision.mutation((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            stageTestRow(snapshotId, 0, source, rowJson).pipe(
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
        expect(
          collision.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 1, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_CONFLICT",
        })
      );
    })
  );
  it.live("rejects a search projection that collides with its signed row", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(snapshotId);
      const rowJson = canonicalizeContentSnapshotRow(source);
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        t.mutation((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            stageTestRow(snapshotId, 0, source, rowJson).pipe(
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
        t.mutation(async (ctx) => {
          const search = await ctx.db.query("quranSearch").unique();
          if (!search) {
            throw new Error("Expected one technical Quran search projection.");
          }
          await ctx.db.patch("quranSearch", search._id, {
            assetId: "asset:en:quran:quran-surah:changed",
          });
        })
      );
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_CONFLICT",
        })
      );
    })
  );
  it.live("rejects an orphaned search projection", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(snapshotId);
      const rowJson = canonicalizeContentSnapshotRow(source);
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        t.mutation((ctx) =>
          ctx.db.insert("quranSearch", {
            assetId: "asset:en:quran:quran-search:1",
            identity: "search:en:1",
            index: 0,
            appLocale: "en",
            rowHash: source.record.rowHash,
            snapshotId,
            surahNumber: 1,
            text: "Technical search text",
          })
        )
      );
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_CONFLICT",
        })
      );
    })
  );
  it.live("keeps non-search rows free from orphaned search projections", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(snapshotId, makeQuranSurah(1));
      const rowJson = canonicalizeContentSnapshotRow(source);
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        t.mutation((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            stageTestRow(snapshotId, 0, source, rowJson).pipe(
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
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).resolves.toBe(true)
      );
      yield* Effect.promise(() =>
        t.mutation((ctx) =>
          ctx.db.insert("quranSearch", {
            assetId: "asset:en:quran:quran-search:1",
            identity: "search:en:1",
            index: 0,
            appLocale: "en",
            rowHash: source.record.rowHash,
            snapshotId,
            surahNumber: 1,
            text: "orphaned",
          })
        )
      );
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_CONFLICT",
        })
      );
    })
  );
  it.live("rejects a noncanonical signed Quran route", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(snapshotId, {
        ...makeQuranSearch("id", 1),
        route: PublicPathSchema.make("quran/noncanonical"),
      });
      const rowJson = canonicalizeContentSnapshotRow(source);
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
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
  it.live("rejects a search row above its aggregate transaction budget", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const source = yield* makeQuranSnapshotRow(
        snapshotId,
        makeQuranSearch("en", 1, "x".repeat(QURAN_SEARCH_DOCUMENT_LIMIT))
      );
      const rowJson = canonicalizeContentSnapshotRow(source);
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        expect(
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              stageTestRow(snapshotId, 0, source, rowJson).pipe(
                Effect.provide(
                  RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
                    tableNames,
                    ctx
                  )
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_SIZE",
        })
      );
    })
  );
});
