import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { finishInviteEmail } from "@repo/backend/confect/emails/invite/completion";
import { deliverInviteEmail } from "@repo/backend/confect/emails/invite/workflow";
import spec from "@repo/backend/confect/emails/invite/workflow.spec";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(
    FunctionImpl.make(spec, "deliverInviteEmail", deliverInviteEmail)
  ),
  Layer.provide(
    FunctionImpl.make(spec, "finishInviteEmail", finishInviteEmail)
  ),
  GroupImpl.finalize
);
