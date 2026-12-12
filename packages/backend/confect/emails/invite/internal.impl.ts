import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { readInviteInput } from "@repo/backend/confect/emails/invite/input";
import { enqueueRenderedInviteProgram } from "@repo/backend/confect/emails/invite/internal";
import spec from "@repo/backend/confect/emails/invite/internal.spec";
import { Effect, Layer } from "effect";

const readInput = FunctionImpl.make(
  spec,
  "readInput",
  Effect.fn("emails.invite.internal.readInput")(function* ({
    inviteId,
    locale,
  }) {
    return yield* readInviteInput(inviteId, locale);
  })
);
const enqueueRendered = FunctionImpl.make(
  spec,
  "enqueueRendered",
  Effect.fn("emails.invite.internal.enqueueRendered")(function* ({
    inviteId,
    requestedAt,
    ...message
  }) {
    return yield* enqueueRenderedInviteProgram(inviteId, requestedAt, message);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(readInput),
  Layer.provide(enqueueRendered),
  GroupImpl.finalize
);
