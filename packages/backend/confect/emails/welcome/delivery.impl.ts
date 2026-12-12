import emailsInternal from "@repo/backend/confect/_generated/refs/emails.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  MutationRunner,
  QueryRunner,
} from "@repo/backend/confect/_generated/services";
import { deliverWelcomeEmailProgram } from "@repo/backend/confect/emails/welcome/delivery";
import spec from "@repo/backend/confect/emails/welcome/delivery.spec";
import { toWelcomeIntentError } from "@repo/backend/confect/emails/welcome/impl";
import { Effect, flow, Layer } from "effect";

const sendWelcomeEmail = FunctionImpl.make(
  spec,
  "sendWelcomeEmail",
  Effect.fn("emails.welcome.delivery.sendWelcomeEmail")(function* ({
    intentId,
  }) {
    const { runQuery } = yield* QueryRunner;
    const { runMutation } = yield* MutationRunner;
    return yield* deliverWelcomeEmailProgram(
      runQuery(emailsInternal.welcome.internal.readIntentInput, {
        intentId,
      }).pipe(
        Effect.mapError(toWelcomeIntentError),
        Effect.catchDefect(flow(toWelcomeIntentError, Effect.fail))
      ),
      (message) =>
        runMutation(emailsInternal.welcome.internal.enqueueRenderedWelcome, {
          intentId,
          ...message,
        }).pipe(
          Effect.mapError(toWelcomeIntentError),
          Effect.catchDefect(flow(toWelcomeIntentError, Effect.fail))
        )
    );
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(sendWelcomeEmail),
  GroupImpl.finalize
);
