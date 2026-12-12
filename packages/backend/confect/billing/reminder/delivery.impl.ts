import billingInternal from "@repo/backend/confect/_generated/refs/billing.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  MutationRunner,
  QueryRunner,
} from "@repo/backend/confect/_generated/services";
import { deliverPassReminderProgram } from "@repo/backend/confect/billing/reminder/delivery";
import spec from "@repo/backend/confect/billing/reminder/delivery.spec";
import { Effect, Layer } from "effect";

const deliver = FunctionImpl.make(
  spec,
  "deliver",
  Effect.fn("billing.reminder.delivery.deliver")(function* ({
    grantId,
    locale,
  }) {
    const { runQuery } = yield* QueryRunner;
    const { runMutation } = yield* MutationRunner;
    return yield* deliverPassReminderProgram(
      runQuery(billingInternal.reminder.internal.readInput, {
        grantId,
        locale,
      }).pipe(Effect.catchTag("SchemaError", Effect.die)),
      (message) =>
        runMutation(billingInternal.reminder.internal.enqueue, {
          grantId,
          ...message,
        }).pipe(Effect.catchTag("SchemaError", Effect.die))
    );
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(deliver),
  GroupImpl.finalize
);
