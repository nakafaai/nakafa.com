import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/emails/digest/delivery.spec";
import { renderDigestEmail } from "@repo/email/templates/digest/email";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "render", renderDigestEmail)),
  GroupImpl.finalize
);
