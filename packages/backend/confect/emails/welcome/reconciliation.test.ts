import { RegisteredConvexFunction } from "@confect/server";
import type { EmailStatus } from "@convex-dev/resend";
import { Resend } from "@convex-dev/resend";
import resendTest from "@convex-dev/resend/test";
import workflowTest from "@convex-dev/workflow/test";
import { afterEach, beforeEach, describe, expect, it } from "@effect/vitest";
import { components } from "@repo/backend/confect/_generated/components";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import { resend } from "@repo/backend/confect/emails/client";
import {
  activateWelcomeIntent,
  declareWelcomeIntent,
} from "@repo/backend/confect/emails/welcome/impl";
import { convexModules } from "@repo/backend/confect/test.setup";
import { workflow } from "@repo/backend/confect/workflow";
import { internal } from "@repo/backend/convex/_generated/api";
import schema from "@repo/backend/convex/schema";
import { MASCOT_CODE } from "@repo/backend/test/mascot";
import type { TestConvex } from "convex-test";
import { convexTest } from "convex-test";
import { Array as Arr, Effect, Order } from "effect";

const testResend = new Resend(components.resend, {
  apiKey: "re_test_welcome_reconciliation",
  testMode: true,
});
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
async function insertEnqueuedIntent(
  test: TestConvex<typeof schema>,
  suffix: string,
  status: EmailStatus["status"]
) {
  return await test.mutation(async (ctx) => {
    const userId = await ctx.db.insert("users", {
      credits: 0,
      creditsResetAt: 0,
      email: `${suffix}@example.com`,
      mascot: MASCOT_CODE,
      name: `Synthetic ${suffix}`,
      plan: "free",
    });
    const componentEmailId = await testResend.sendEmailManually(
      ctx,
      {
        from: "Nakafa <nakafa@notifications.nakafa.com>",
        subject: "Welcome",
        to: "delivered@resend.dev",
      },
      async () => `provider-${suffix}`
    );
    if (status !== "sent") {
      await ctx.runMutation(components.resend.lib.updateManualEmail, {
        emailId: componentEmailId,
        status,
      });
    }
    const intentId = await ctx.db.insert("welcomeEmailIntents", {
      componentEmailId,
      phase: "enqueued",
      userId,
    });
    return {
      componentEmailId,
      intentId,
    };
  });
}
async function insertScheduledIntent(
  test: TestConvex<typeof schema>,
  suffix: string
) {
  const userId = await test.mutation((ctx) =>
    ctx.db.insert("users", {
      credits: 0,
      creditsResetAt: 0,
      email: `${suffix}@example.com`,
      mascot: MASCOT_CODE,
      name: `Synthetic ${suffix}`,
      plan: "free",
    })
  );
  const intentId = await test.mutation((ctx) =>
    Effect.runPromise(
      declareWelcomeIntent(userId).pipe(
        Effect.provide(
          RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
            tableNames,
            ctx
          )
        )
      )
    )
  );
  await test.mutation((ctx) =>
    Effect.runPromise(
      activateWelcomeIntent(userId, "en").pipe(
        Effect.provide(
          RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
            tableNames,
            ctx
          )
        )
      )
    )
  );
  return intentId;
}
describe("emails/welcome/reconciliation", () => {
  it("retains a scheduled intent while its workflow is still running", async () => {
    const test = convexTest(schema, convexModules);
    workflowTest.register(test);
    const intentId = await insertScheduledIntent(test, "in-progress");
    await test.mutation(
      internal.emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle,
      {
        cursor: null,
        phase: "scheduled",
      }
    );
    expect(
      await test.query((ctx) => ctx.db.get("welcomeEmailIntents", intentId))
    ).toMatchObject({
      phase: "scheduled",
    });
  });
  it("fails closed when a terminal workflow cannot be cleaned", async () => {
    const test = convexTest(schema, convexModules);
    workflowTest.register(test);
    const intentId = await insertScheduledIntent(test, "uncleanable");
    vi.spyOn(workflow, "status").mockResolvedValueOnce({
      result: null,
      type: "completed",
    });
    vi.spyOn(workflow, "cleanup").mockResolvedValueOnce(false);
    await expect(
      test.mutation(
        internal.emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle,
        {
          cursor: null,
          phase: "scheduled",
        }
      )
    ).rejects.toThrow("Unable to process the welcome email intent.");
    expect(
      await test.query((ctx) => ctx.db.get("welcomeEmailIntents", intentId))
    ).toMatchObject({
      phase: "scheduled",
    });
  });
  it("retains only component deliveries that account deletion can cancel", async () => {
    const test = convexTest(schema, convexModules);
    resendTest.register(test);
    const waiting = await insertEnqueuedIntent(test, "waiting", "waiting");
    const queued = await insertEnqueuedIntent(test, "queued", "queued");
    await insertEnqueuedIntent(test, "sent", "sent");
    await insertEnqueuedIntent(test, "failed", "failed");
    await insertEnqueuedIntent(test, "cancelled", "cancelled");
    await test.mutation(
      internal.emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle,
      {
        cursor: null,
        phase: "enqueued",
      }
    );
    const retained = await test.query((ctx) =>
      ctx.db.query("welcomeEmailIntents").collect()
    );
    expect(
      Arr.sort(
        Arr.map(retained, (intent) => intent._id),
        Order.String
      )
    ).toEqual(Arr.sort([waiting.intentId, queued.intentId], Order.String));
  });
  it("releases an intent after component retention removed its record", async () => {
    const test = convexTest(schema, convexModules);
    resendTest.register(test);
    const missing = await insertEnqueuedIntent(test, "missing", "failed");
    await test.mutation((ctx) =>
      ctx.runMutation(components.resend.lib.cleanupOldEmails, {
        olderThan: -1,
      })
    );
    await test.mutation(
      internal.emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle,
      {
        cursor: null,
        phase: "enqueued",
      }
    );
    expect(
      await test.query((ctx) =>
        testResend.status(ctx, missing.componentEmailId)
      )
    ).toBeNull();
    expect(
      await test.query((ctx) =>
        ctx.db.get("welcomeEmailIntents", missing.intentId)
      )
    ).toBeNull();
  });
  it("retains an uninspectable handle without blocking healthy rows", async () => {
    const test = convexTest(schema, convexModules);
    resendTest.register(test);
    const retained = await insertEnqueuedIntent(test, "uninspectable", "sent");
    const released = await insertEnqueuedIntent(test, "healthy", "sent");
    vi.spyOn(resend, "status").mockRejectedValueOnce(
      new Error("Synthetic component read failure")
    );
    await test.mutation(
      internal.emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle,
      {
        cursor: null,
        phase: "enqueued",
      }
    );
    expect(
      await test.query((ctx) =>
        ctx.db.get("welcomeEmailIntents", retained.intentId)
      )
    ).not.toBeNull();
    expect(
      await test.query((ctx) =>
        ctx.db.get("welcomeEmailIntents", released.intentId)
      )
    ).toBeNull();
  });
  it("continues beyond one hard-bounded page", async () => {
    vi.useFakeTimers();
    const test = convexTest(schema, convexModules);
    resendTest.register(test);
    for (let index = 0; index < 33; index += 1) {
      await insertEnqueuedIntent(test, `page-${index}`, "sent");
    }
    await test.mutation(
      internal.emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle,
      {
        cursor: null,
        phase: "enqueued",
      }
    );
    await test.finishAllScheduledFunctions(vi.runAllTimers);
    expect(
      await test.query((ctx) => ctx.db.query("welcomeEmailIntents").collect())
    ).toEqual([]);
  });
});
