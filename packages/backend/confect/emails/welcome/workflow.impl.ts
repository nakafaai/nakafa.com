import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { deliverWelcomeEmail } from "@repo/backend/confect/emails/welcome/workflow";
import spec from "@repo/backend/confect/emails/welcome/workflow.spec";
import { Layer } from "effect";
export default GroupImpl.make(spec).pipe(
  Layer.provide(
    FunctionImpl.make(spec, "deliverWelcomeEmail", deliverWelcomeEmail)
  ),
  GroupImpl.finalize
);
