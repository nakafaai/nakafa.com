import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/emails/notice/delivery.spec";
import { renderNoticeEmail } from "@repo/email/templates/notice/email";
import { Effect, Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(
    FunctionImpl.make(spec, "render", ({ inputs }) =>
      Effect.forEach(inputs, renderNoticeEmail)
    )
  ),
  GroupImpl.finalize
);
