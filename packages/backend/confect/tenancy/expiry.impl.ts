import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tenantInvitesTable from "@repo/backend/confect/_generated/tables/tenantInvites";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import spec from "@repo/backend/confect/tenancy/expiry.spec";
import {
  expireDueInvites,
  expireInvite,
} from "@repo/backend/confect/tenancy/invite";
import { Effect, Layer } from "effect";

/** Expires a still-pending invite and records it under its Person; any other invite is left as it is. */
const invite = FunctionImpl.make(
  spec,
  "invite",
  Effect.fn("tenancy.expiry.invite")(function* ({ inviteId }) {
    const reader = yield* DatabaseReader;
    const stored = yield* reader
      .table(tenantInvitesTable)
      .get(inviteId)
      .pipe(Effect.orDie);
    const person = yield* reader
      .table(tenantPeopleTable)
      .get(stored.personId)
      .pipe(Effect.orDie);
    yield* expireInvite(stored, person);
    return null;
  })
);

/** The hourly backstop: expires every due invite whose own run never happened. */
const sweep = FunctionImpl.make(
  spec,
  "sweep",
  Effect.fn("tenancy.expiry.sweep")(function* () {
    yield* expireDueInvites();
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(invite),
  Layer.provide(sweep),
  GroupImpl.finalize
);
