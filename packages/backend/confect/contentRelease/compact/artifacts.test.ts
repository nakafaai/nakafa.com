import { mutationLayer } from "@confect/server/RegisteredConvexFunction";
import { describe, expect, it } from "@effect/vitest";
import { MAX_SIGNED_ARTIFACT_BYTES } from "@nakafa/aksara-contracts/limits";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { compactProgram } from "@repo/backend/confect/contentRelease/compact";
import { compactArtifacts } from "@repo/backend/confect/contentRelease/compact/artifacts";
import {
  ARTIFACT_PAGE_COUNT,
  TRANSACTION_READ_HEADROOM,
  TRANSACTION_READ_LIMIT,
} from "@repo/backend/confect/contentRelease/spec";
import { convexModules } from "@repo/backend/confect/test.setup";
import schema from "@repo/backend/convex/schema";
import { insertTestArtifact } from "@repo/backend/test/content/artifact";
import {
  ceilingArtifactJson,
  insertCeilingReferences,
  transactionBytes,
} from "@repo/backend/test/content/budget";
import { insertCompaction } from "@repo/backend/test/content/compact";
import { testTextHash } from "@repo/backend/test/content/release";
import { convexTest } from "convex-test";
import { Array as Arr, Effect } from "effect";

describe("contentRelease/compact/artifacts", () => {
  it("freezes artifact expiry at the durable cycle start", async () => {
    const t = convexTest(schema, convexModules);
    const expiredHash = `sha256:${"1".repeat(64)}`;
    const futureHash = `sha256:${"2".repeat(64)}`;
    await t.mutation(async (ctx) => {
      await ctx.db.insert("contentState", {
        articleSlot: "blue",
        key: "primary",
        materialSlot: "blue",
        nextSequence: 2,
        searchSlot: "blue",
        updatedAt: 0,
      });
      await insertCompaction(ctx, {
        compactFloor: 1,
        compactFrom: 0,
        compactPhase: "facts",
        compactStartedAt: 0,
      });
      for (const artifact of [
        {
          artifactHash: expiredHash,
          retainUntil: 0,
        },
        {
          artifactHash: futureHash,
          retainUntil: 1,
        },
      ]) {
        await insertTestArtifact(ctx, {
          artifactHash: artifact.artifactHash,
          artifactJson: "{}",
          retainUntil: artifact.retainUntil,
        });
      }
    });
    await expect(
      t.mutation((ctx) =>
        Effect.runPromise(
          compactProgram().pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        )
      )
    ).resolves.toMatchObject({
      complete: false,
      deleted: 1,
      phase: "snapshots",
    });
    await expect(
      t.mutation((ctx) =>
        Effect.runPromise(
          compactProgram().pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        )
      )
    ).resolves.toMatchObject({
      complete: false,
      floor: 1,
      phase: "releases",
    });
    await expect(
      t.mutation((ctx) =>
        Effect.runPromise(
          compactProgram().pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        )
      )
    ).resolves.toMatchObject({
      complete: true,
      floor: 1,
    });
    const hashes = await t.run(async (ctx) => ({
      artifacts: Arr.map(
        await ctx.db.query("contentArtifacts").collect(),
        ({ artifactHash }) => artifactHash
      ),
      facts: Arr.map(
        await ctx.db.query("contentArtifactFacts").collect(),
        ({ artifactHash }) => artifactHash
      ),
    }));
    expect(hashes).toEqual({ artifacts: [futureHash], facts: [futureHash] });
  });
  it("yields artifact compaction at the bounded maintenance page", async () => {
    const t = convexTest(schema, convexModules);
    await t.mutation(async (ctx) => {
      await ctx.db.insert("contentState", {
        articleSlot: "blue",
        key: "primary",
        materialSlot: "blue",
        nextSequence: 2,
        searchSlot: "blue",
        updatedAt: 0,
      });
      await insertCompaction(ctx, {
        compactFloor: 1,
        compactFrom: 0,
        compactPhase: "facts",
        compactStartedAt: 1,
      });
      for (let index = 0; index < ARTIFACT_PAGE_COUNT + 1; index += 1) {
        await insertTestArtifact(ctx, {
          artifactHash: `sha256:${index.toString(16).padStart(64, "0")}`,
          artifactJson: "{}",
          retainUntil: 0,
        });
      }
    });
    await expect(
      t.mutation((ctx) =>
        Effect.runPromise(
          compactProgram().pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        )
      )
    ).resolves.toMatchObject({
      complete: false,
      deleted: ARTIFACT_PAGE_COUNT,
      phase: "facts",
    });
    await expect(
      t.mutation((ctx) =>
        Effect.runPromise(
          compactProgram().pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        )
      )
    ).resolves.toMatchObject({
      complete: false,
      deleted: 1,
      phase: "snapshots",
    });
  });
  it.each([
    ["referenced", 0],
    ["unreferenced", ARTIFACT_PAGE_COUNT],
  ] as const)(
    "keeps a full page of expired %s artifacts under the read budget",
    async (reach, deleted) => {
      const t = convexTest(schema, convexModules);
      const artifactHashes = Array.from(
        { length: ARTIFACT_PAGE_COUNT },
        (_, index) => testTextHash(`artifact-${index}`)
      );
      await t.mutation(async (ctx) => {
        for (const artifactHash of artifactHashes) {
          await insertTestArtifact(ctx, {
            artifactHash,
            artifactJson: ceilingArtifactJson(artifactHash),
            retainUntil: 0,
          });
        }
        if (reach === "referenced") {
          await insertCeilingReferences(ctx, artifactHashes, 1);
        }
      });

      const { bytesRead, result } = await t.mutation(async (ctx) => ({
        result: await Effect.runPromise(
          compactArtifacts(null, 0).pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        ),
        bytesRead: await transactionBytes(ctx),
      }));

      expect(result.deleted).toBe(deleted);
      // Each artifact read either its maximal item reference or its body.
      expect(bytesRead).toBeGreaterThan(
        ARTIFACT_PAGE_COUNT * MAX_SIGNED_ARTIFACT_BYTES
      );
      expect(bytesRead).toBeLessThanOrEqual(
        TRANSACTION_READ_LIMIT - TRANSACTION_READ_HEADROOM
      );
    }
  );
});
