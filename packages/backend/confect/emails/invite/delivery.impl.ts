import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/emails/invite/delivery.spec";
import { renderInviteEmail } from "@repo/email/templates/invite/email";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "render", renderInviteEmail)),
  GroupImpl.finalize
);
