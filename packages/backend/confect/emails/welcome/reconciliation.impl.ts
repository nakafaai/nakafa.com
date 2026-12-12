import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { reconcileWelcomeIntentLifecycleProgram } from "@repo/backend/confect/emails/welcome/reconciliation";
import spec from "@repo/backend/confect/emails/welcome/reconciliation.spec";
import { Effect, Layer } from "effect";

const reconcileWelcomeIntentLifecycle = FunctionImpl.make(
  spec,
  "reconcileWelcomeIntentLifecycle",
  Effect.fn("emails.welcome.reconciliation.reconcileWelcomeIntentLifecycle")(
    function* ({ cursor, phase }) {
      return yield* reconcileWelcomeIntentLifecycleProgram(phase, cursor);
    }
  )
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(reconcileWelcomeIntentLifecycle),
  GroupImpl.finalize
);
