import { RegisteredConvexFunction, RegisteredFunction } from "@confect/server";
import type confectSchema from "@repo/backend/confect/_generated/schema";
// @vitest-environment node

import { assert, describe, expect, it } from "@effect/vitest";
import { ReleaseIdSchema } from "@nakafa/aksara-contracts/ids";
import type { SignedContentRelease } from "@nakafa/aksara-contracts/release";
import {
  ContentReleaseManifestSchema,
  SignedContentReleaseSchema,
} from "@nakafa/aksara-contracts/release";
import { ContentSnapshotKindSchema } from "@nakafa/aksara-contracts/release/snapshot/scope";
import {
  inheritContentSnapshots,
  invertContentSnapshots,
  replaceContentSnapshot,
} from "@nakafa/aksara-contracts/release/snapshot/spec";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import type { ReleaseRole } from "@repo/backend/confect/contentRelease/model";
import {
  proveSnapshotFamily,
  verifyReleaseSnapshots,
} from "@repo/backend/confect/contentRelease/proof/snapshot";
import { encodeSnapshotJson } from "@repo/backend/confect/contentRelease/wire";
import { convexModules } from "@repo/backend/confect/test.setup";
import schema from "@repo/backend/convex/schema";
import {
  testEmptyManifest,
  testSignedRelease,
} from "@repo/backend/test/content/proof";
import { testPublicationScope } from "@repo/backend/test/content/release";
import { insertCompletedRelease } from "@repo/backend/test/content/stage";
import {
  makeProgramSnapshotData,
  signInheritingRelease,
  signProgramRelease,
  stageProgramSnapshot,
} from "@repo/backend/test/program/snapshot";
import { makeQuranSnapshot } from "@repo/backend/test/quran/snapshot";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Option, Predicate, Schema } from "effect";

/** Proves each family in its own step, as the proof workflow does, then joins the proofs. */
const proveRelease = Effect.fn("test.contentRelease.proveRelease")(function* (
  release: SignedContentRelease,
  role: ReleaseRole,
  stagedSnapshotBatches: number,
  stagedSnapshotRows: number
) {
  const proofs = yield* Effect.forEach(
    ContentSnapshotKindSchema.literals,
    (family) => proveSnapshotFamily(release, role, family)
  );
  return yield* verifyReleaseSnapshots(
    release,
    role,
    stagedSnapshotBatches,
    stagedSnapshotRows,
    Arr.filter(proofs, Predicate.isNotNull)
  );
});

describe("contentRelease/proof/snapshot", () => {
  it.live(
    "rejects a Quran manifest whose provenance became blocked in storage",
    () =>
      Effect.gen(function* () {
        const runtimeServices = yield* Effect.context<never>();
        const snapshot = yield* makeQuranSnapshot();
        const snapshots = {
          ...inheritContentSnapshots(null),
          quran: replaceContentSnapshot({
            baseSnapshotId: null,
            resultSnapshotId: snapshot.manifest.snapshotId,
            rowCount: snapshot.manifest.projectionCount,
            rowDigest: snapshot.manifest.snapshotId,
          }),
        };
        const blockedEmpty = yield* testEmptyManifest(
          ReleaseIdSchema.make("release-blocked-quran")
        );
        const release = yield* testSignedRelease(
          ContentReleaseManifestSchema.make({
            ...blockedEmpty,
            scope: testPublicationScope({
              snapshots,
            }),
            snapshots,
          })
        );
        yield* Effect.promise(async () => {
          const t = convexTest(schema, convexModules);
          await t.mutation(async (ctx) => {
            await insertCompletedRelease(
              ctx,
              release,
              snapshot.manifest.projectionCount
            );
            await ctx.db.insert("contentSnapshots", {
              createdAt: 1,
              family: "quran",
              retainUntil: 100,
              snapshotId: snapshot.manifest.snapshotId,
              snapshotJson: encodeSnapshotJson({
                ...snapshot,
                manifest: {
                  ...snapshot.manifest,
                  provenanceStatus: "blocked",
                },
              }),
            });
          });
          await expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                proveRelease(
                  release,
                  "candidate",
                  1,
                  snapshot.manifest.projectionCount
                ).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).rejects.toMatchObject({
            code: "CONTENT_RELEASE_UNSUPPORTED",
          });
        });
      })
  );
  it.live("replays all staged rows through the shared snapshot verifier", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const data = yield* makeProgramSnapshotData();
      const release = yield* signProgramRelease(data, "release-test");
      const t = convexTest(schema, convexModules);
      const batchSize = 3;
      const batchCount = Math.ceil(data.rowJson.length / batchSize);
      yield* Effect.promise(() =>
        t.mutation((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            stageProgramSnapshot(data, batchSize).pipe(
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
          t.action((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              proveRelease(
                release,
                "candidate",
                batchCount,
                data.rowJson.length
              ).pipe(
                Effect.provide(
                  RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                )
              )
            )
          )
        ).resolves.toEqual({
          snapshots: data.snapshots,
          stagedRows: data.rowJson.length,
        })
      );
      yield* Effect.promise(() =>
        expect(
          t.action((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              proveRelease(
                release,
                "candidate",
                batchCount,
                data.rowJson.length - 1
              ).pipe(
                Effect.provide(
                  RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                )
              )
            )
          )
        ).rejects.toMatchObject({
          code: "CONTENT_RELEASE_INTEGRITY",
        })
      );
      // Missing, duplicated, and misnamed proofs never stand in for the replaced family.
      const proof = yield* Effect.promise(() =>
        t.action((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            proveSnapshotFamily(release, "candidate", "program").pipe(
              Effect.provide(
                RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
              )
            )
          )
        )
      );
      assert(proof);
      for (const proofs of [
        [],
        [proof, proof],
        [{ ...proof, family: "quran" as const }],
      ]) {
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                verifyReleaseSnapshots(
                  release,
                  "candidate",
                  batchCount,
                  data.rowJson.length,
                  proofs
                ).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).rejects.toMatchObject({ code: "CONTENT_RELEASE_INTEGRITY" })
        );
      }
    })
  );
  it.live("rejects tampered physical rows during canonical proof replay", () =>
    Effect.gen(function* () {
      const runtimeServices = yield* Effect.context<never>();
      const data = yield* makeProgramSnapshotData();
      const release = yield* signProgramRelease(data, "release-test");
      const t = convexTest(schema, convexModules);
      yield* Effect.promise(() =>
        t.mutation((ctx) =>
          Effect.runPromiseWith(runtimeServices)(
            stageProgramSnapshot(data).pipe(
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
      const secondRow = Arr.get(data.rowJson, 1);
      if (Option.isNone(secondRow) || !secondRow.value) {
        throw new Error("Expected a second program snapshot row.");
      }
      yield* Effect.promise(() =>
        t.mutation(async (ctx) => {
          const first = await ctx.db
            .query("programCatalog")
            .withIndex("by_snapshotId_and_index", (query) =>
              query.eq("snapshotId", data.snapshotId).eq("index", 0)
            )
            .unique();
          if (!first) {
            throw new Error("Expected first program row.");
          }
          await ctx.db.patch("programCatalog", first._id, {
            rowJson: secondRow.value,
          });
        })
      );
      yield* Effect.promise(() =>
        expect(
          t.action((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              proveRelease(release, "candidate", 1, data.rowJson.length).pipe(
                Effect.provide(
                  RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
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
  it.live(
    "accepts only the exact zero-copy inverse for rollback candidates and recovery",
    () =>
      Effect.gen(function* () {
        const runtimeServices = yield* Effect.context<never>();
        const data = yield* makeProgramSnapshotData();
        const base = yield* signProgramRelease(data, "release-base");
        const rollbackSnapshots = invertContentSnapshots(
          base.manifest.snapshots
        );
        const recoveryEmpty = yield* testEmptyManifest(
          ReleaseIdSchema.make("release-recovery")
        );
        const rollbackManifest = ContentReleaseManifestSchema.make({
          ...recoveryEmpty,
          baseActiveAppLocales: base.manifest.activeAppLocales,
          baseManifestHash: base.manifestHash,
          baseReleaseId: base.manifest.releaseId,
          baseResultCount: base.manifest.resultCount,
          baseResultDigest: base.manifest.resultDigest,
          origin: {
            kind: "rollback",
            releaseId: base.manifest.releaseId,
          },
          scope: testPublicationScope({
            snapshots: rollbackSnapshots,
          }),
          snapshots: rollbackSnapshots,
        });
        const rollback = yield* testSignedRelease(rollbackManifest);
        const driftSnapshots = inheritContentSnapshots(null);
        const drift = yield* testSignedRelease(
          ContentReleaseManifestSchema.make({
            ...rollbackManifest,
            scope: testPublicationScope({
              snapshots: driftSnapshots,
            }),
            snapshots: driftSnapshots,
          })
        );
        const t = convexTest(schema, convexModules);
        yield* Effect.promise(() =>
          t.mutation((ctx) =>
            insertCompletedRelease(ctx, base, data.rowJson.length)
          )
        );
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                proveRelease(rollback, "candidate", 0, 0).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).resolves.toEqual({
            snapshots: rollback.manifest.snapshots,
            stagedRows: 0,
          })
        );
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                proveRelease(rollback, "candidate", 1, 0).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).rejects.toMatchObject({
            code: "CONTENT_RELEASE_INTEGRITY",
          })
        );
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                proveRelease(rollback, "recovery", 0, 0).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).resolves.toEqual({
            snapshots: rollback.manifest.snapshots,
            stagedRows: 0,
          })
        );
        // A restoring release stages no rows, so it accepts no family proof.
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                verifyReleaseSnapshots(rollback, "recovery", 0, 0, [
                  {
                    family: "program",
                    stagedRows: 0,
                    state: rollback.manifest.snapshots.program,
                  },
                ]).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).rejects.toMatchObject({
            code: "CONTENT_RELEASE_INTEGRITY",
          })
        );
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                proveRelease(drift, "recovery", 0, 0).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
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
  it.live(
    "rejects a base whose stored signed manifest no longer matches the selected hash",
    () =>
      Effect.gen(function* () {
        const runtimeServices = yield* Effect.context<never>();
        const data = yield* makeProgramSnapshotData();
        const base = yield* signProgramRelease(data, "release-base");
        const release = yield* signInheritingRelease(base);
        const other = yield* signProgramRelease(data, "release-other");
        const t = convexTest(schema, convexModules);
        yield* Effect.promise(() =>
          t.mutation(async (ctx) => {
            const id = await insertCompletedRelease(
              ctx,
              base,
              data.rowJson.length
            );
            await ctx.db.patch("contentReleases", id, {
              releaseJson: Schema.encodeSync(
                Schema.fromJsonString(SignedContentReleaseSchema)
              )(other),
            });
            assert(await ctx.db.get("contentReleases", id));
          })
        );
        yield* Effect.promise(() =>
          expect(
            t.action((ctx) =>
              Effect.runPromiseWith(runtimeServices)(
                proveRelease(release, "candidate", 0, 0).pipe(
                  Effect.provide(
                    RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                  )
                )
              )
            )
          ).rejects.toMatchObject({
            code: "CONTENT_RELEASE_STALE_BASE",
          })
        );
      })
  );
  it.live(
    "proves a candidate that replaces no family with no staged rows",
    () =>
      Effect.gen(function* () {
        const runtimeServices = yield* Effect.context<never>();
        const data = yield* makeProgramSnapshotData();
        const base = yield* signProgramRelease(data, "release-base");
        const release = yield* signInheritingRelease(base);
        const t = convexTest(schema, convexModules);
        yield* Effect.promise(() =>
          t.mutation(async (ctx) => {
            await insertCompletedRelease(ctx, base, data.rowJson.length);
          })
        );
        const verified = yield* Effect.promise(() =>
          t.action((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              proveRelease(release, "candidate", 0, 0).pipe(
                Effect.provide(
                  RegisteredFunction.actionLayer<typeof confectSchema>(ctx)
                )
              )
            )
          )
        );
        expect(verified.stagedRows).toBe(0);
        expect(verified.snapshots).toStrictEqual(release.manifest.snapshots);
      })
  );
});
