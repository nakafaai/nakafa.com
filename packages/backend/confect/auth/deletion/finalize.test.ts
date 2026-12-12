import { Ref } from "@confect/core";
import { mutationLayer } from "@confect/server/RegisteredConvexFunction";
import { afterEach, describe, expect, it } from "@effect/vitest";
import { components } from "@repo/backend/confect/_generated/components";
import refs from "@repo/backend/confect/_generated/refs";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { ACCOUNT_DELETION_TRANSACTION_BATCH_SIZE } from "@repo/backend/confect/auth/deletion/constants";
import { finalizeAccountDeletion } from "@repo/backend/confect/auth/deletion/finalize";
import { createConvexTestWithAuth } from "@repo/backend/confect/test.helpers";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import type { MutationCtx } from "@repo/backend/convex/_generated/server";
import type schema from "@repo/backend/convex/schema";
import {
  seedAccountAgents,
  seedDeletionUser,
} from "@repo/backend/test/deletion/seed";
import type { TestConvex } from "convex-test";
import { Array as Arr, Effect } from "effect";

const NOW = Date.UTC(2026, 6, 28, 10, 0, 0);
const finalizeName = Ref.getConvexFunctionName(
  refs.internal.auth.deletion.workflow.finalize
);
const launchName = Ref.getConvexFunctionName(
  refs.internal.auth.deletion.workflow.launch
);

/** Runs one finalize step in its own transaction, as the scheduled function does. */
function finalize(t: TestConvex<typeof schema>, userId: Id<"users">) {
  return t.mutation((ctx) =>
    Effect.runPromise(
      finalizeAccountDeletion(userId).pipe(
        Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
      )
    )
  );
}

/** The arguments of each pending job of one function, oldest first. */
function pendingJobs(t: TestConvex<typeof schema>, name: string) {
  return t.query(async (ctx) =>
    Arr.map(
      Arr.filter(
        await ctx.db.system.query("_scheduled_functions").collect(),
        (job) => job.name === name && job.state.kind === "pending"
      ),
      (job) => job.args
    )
  );
}

/** The user that Convex Auth's Google component links a Google subject to, if any. */
function googleUserOf(t: TestConvex<typeof schema>, providerAccountId: string) {
  return t.query((ctx) =>
    ctx.runQuery(components.authGoogle.provider.getUserIdByAccount, {
      providerAccountId,
    })
  );
}

/** Links a Google subject to a user, as a first Google sign-in does. */
function linkGoogle(
  ctx: MutationCtx,
  providerAccountId: string,
  userId: Id<"users">
) {
  return ctx.runMutation(
    components.authGoogle.provider._internal_dangerous_createAccount,
    { providerAccountId, userId }
  );
}

/** Every grant and unspent code that an account's agents still hold. */
function agentRows(ctx: MutationCtx, userId: Id<"users">) {
  return Promise.all([
    ctx.db
      .query("agentGrants")
      .withIndex("by_userId", (query) => query.eq("userId", userId))
      .collect(),
    ctx.db
      .query("agentCodes")
      .withIndex("by_userId", (query) => query.eq("userId", userId))
      .collect(),
  ]);
}

describe("auth/deletion/finalize", () => {
  afterEach(() => vi.useRealTimers());

  it("leaves an account that is gone, live, or already cleaning up as it is", async () => {
    const t = createConvexTestWithAuth();
    const gone = await t.mutation(async (ctx) => {
      const id = await seedDeletionUser(ctx, "gone");
      await ctx.db.delete("users", id);
      return id;
    });
    const live = await t.mutation((ctx) => seedDeletionUser(ctx, "live"));
    const started = await t.mutation((ctx) =>
      seedDeletionUser(ctx, "started", {
        deletedAt: NOW,
        deletionCleanupStartedAt: NOW,
      })
    );
    const before = await t.query(async (ctx) => [
      await ctx.db.get("users", live),
      await ctx.db.get("users", started),
    ]);
    for (const userId of [gone, live, started]) {
      await finalize(t, userId);
    }
    await expect(
      t.query(async (ctx) => [
        await ctx.db.get("users", live),
        await ctx.db.get("users", started),
      ])
    ).resolves.toEqual(before);
    await expect(pendingJobs(t, launchName)).resolves.toEqual([]);
    await expect(pendingJobs(t, finalizeName)).resolves.toEqual([]);
  });

  it("deletes the account's agents, writes the tombstone and starts the cleanup", async () => {
    const t = createConvexTestWithAuth();
    const userId = await t.mutation(async (ctx) => {
      const id = await seedDeletionUser(ctx, "finalize-owner", {
        deletedAt: NOW,
      });
      await ctx.db.patch("users", id, {
        bio: "Suka matematika.",
        image: "https://example.com/owner.png",
        role: "teacher",
        username: "finalize-owner",
      });
      await seedAccountAgents(ctx, id, 2, NOW);
      return id;
    });
    await finalize(t, userId);
    const owner = await t.query((ctx) => ctx.db.get("users", userId));
    expect(owner).toMatchObject({
      credits: 0,
      creditsResetAt: 0,
      deletedAt: NOW,
      email: `deleted-${userId}@account.nakafa.invalid`,
      name: "Deleted user",
      plan: "free",
    });
    for (const field of ["bio", "image", "role", "username"]) {
      expect(owner).not.toHaveProperty(field);
    }
    await expect(t.mutation((ctx) => agentRows(ctx, userId))).resolves.toEqual([
      [],
      [],
    ]);
    await expect(pendingJobs(t, launchName)).resolves.toEqual([[{ userId }]]);
    await expect(pendingJobs(t, finalizeName)).resolves.toEqual([]);
  });

  it("erases the account's Google accounts on its last step, and no other account's", async () => {
    const t = createConvexTestWithAuth();
    const [userId, otherId] = await t.mutation(async (ctx) => {
      const id = await seedDeletionUser(ctx, "google-owner", {
        deletedAt: NOW,
      });
      const other = await seedDeletionUser(ctx, "google-other");
      await seedAccountAgents(
        ctx,
        id,
        ACCOUNT_DELETION_TRANSACTION_BATCH_SIZE + 1,
        NOW
      );
      await linkGoogle(ctx, "google-subject-1", id);
      await linkGoogle(ctx, "google-subject-2", id);
      await linkGoogle(ctx, "google-subject-other", other);
      await ctx.db.insert("googleAccounts", {
        hostedDomain: "harapan.sch.id",
        subject: "google-subject-1",
        userId: id,
      });
      await ctx.db.insert("googleAccounts", {
        subject: "google-subject-other",
        userId: other,
      });
      return [id, other];
    });
    await finalize(t, userId);
    await expect(googleUserOf(t, "google-subject-1")).resolves.toBe(userId);
    await finalize(t, userId);
    await expect(googleUserOf(t, "google-subject-1")).resolves.toBeNull();
    await expect(googleUserOf(t, "google-subject-2")).resolves.toBeNull();
    await expect(googleUserOf(t, "google-subject-other")).resolves.toBe(
      otherId
    );
    await expect(
      t.query((ctx) => ctx.db.query("googleAccounts").collect())
    ).resolves.toMatchObject([
      { subject: "google-subject-other", userId: otherId },
    ]);
  });

  it("erases the welcome email the deleted account was still owed", async () => {
    const t = createConvexTestWithAuth();
    const userId = await t.mutation(async (ctx) => {
      const id = await seedDeletionUser(ctx, "owed-welcome", {
        deletedAt: NOW,
      });
      await ctx.db.insert("welcomeEmailIntents", {
        phase: "awaiting-onboarding",
        userId: id,
      });
      return id;
    });
    await finalize(t, userId);
    await expect(
      t.query((ctx) =>
        ctx.db
          .query("welcomeEmailIntents")
          .withIndex("by_userId", (query) => query.eq("userId", userId))
          .collect()
      )
    ).resolves.toEqual([]);
  });

  it("deletes a full page of agents per transaction and asks again before the tombstone", async () => {
    const t = createConvexTestWithAuth();
    const userId = await t.mutation(async (ctx) => {
      const id = await seedDeletionUser(ctx, "many-agents", {
        deletedAt: NOW,
      });
      await seedAccountAgents(
        ctx,
        id,
        ACCOUNT_DELETION_TRANSACTION_BATCH_SIZE + 1,
        NOW
      );
      return id;
    });
    await finalize(t, userId);
    const [grants, codes] = await t.mutation((ctx) => agentRows(ctx, userId));
    expect(grants).toHaveLength(1);
    expect(codes).toHaveLength(1);
    await expect(
      t.query((ctx) => ctx.db.get("users", userId))
    ).resolves.toMatchObject({ email: "many-agents@example.com" });
    await expect(pendingJobs(t, finalizeName)).resolves.toEqual([[{ userId }]]);
    await expect(pendingJobs(t, launchName)).resolves.toEqual([]);
    await finalize(t, userId);
    await expect(t.mutation((ctx) => agentRows(ctx, userId))).resolves.toEqual([
      [],
      [],
    ]);
    await expect(pendingJobs(t, launchName)).resolves.toEqual([[{ userId }]]);
  });

  it("rolls the tombstone back when the cleanup cannot be scheduled", async () => {
    const t = createConvexTestWithAuth();
    const userId = await t.mutation((ctx) =>
      seedDeletionUser(ctx, "scheduler-failure", { deletedAt: NOW })
    );
    const before = await t.query((ctx) => ctx.db.get("users", userId));
    await expect(
      t.mutation((ctx) => {
        vi.spyOn(ctx.scheduler, "runAfter").mockRejectedValueOnce(
          new Error("scheduler offline")
        );
        return Effect.runPromise(
          finalizeAccountDeletion(userId).pipe(
            Effect.provide(mutationLayer<typeof confectSchema>(tableNames, ctx))
          )
        );
      })
    ).rejects.toMatchObject({
      code: "USER_CLEANUP_FAILED",
      message: "Unable to complete account cleanup.",
    });
    await expect(
      t.query((ctx) => ctx.db.get("users", userId))
    ).resolves.toEqual(before);
  });
});
