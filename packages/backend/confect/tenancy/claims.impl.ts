import type { GenericId } from "@confect/core";
import type {
  TenantInvitesDoc,
  UsersDoc,
} from "@repo/backend/confect/_generated/docs";
import tenancyInternal from "@repo/backend/confect/_generated/refs/tenancy.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import googleAccountsTable from "@repo/backend/confect/_generated/tables/googleAccounts";
import tenantInvitesTable from "@repo/backend/confect/_generated/tables/tenantInvites";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { isAccountDeletionPending } from "@repo/backend/confect/auth/deletion/state";
import { isLoginAddress } from "@repo/backend/confect/identity/address";
import { systemActor } from "@repo/backend/confect/tenancy/actor";
import { personAuthority } from "@repo/backend/confect/tenancy/authority";
import type { ClaimedAccount } from "@repo/backend/confect/tenancy/claim";
import { bindPerson } from "@repo/backend/confect/tenancy/claim";
import { CLAIM_PAGE_SIZE } from "@repo/backend/confect/tenancy/claims";
import spec from "@repo/backend/confect/tenancy/claims.spec";
import {
  admitsAddress,
  admitsHostedDomains,
} from "@repo/backend/confect/tenancy/policy";
import type { InviteState } from "@repo/backend/confect/tenancy/schema";
import {
  Array as Arr,
  Clock,
  Duration,
  Effect,
  Layer,
  Option,
  Struct,
} from "effect";

/**
 * The verified address of an account. Every address with a mailbox is one
 * Google verified, lowercase, which is the form invites store (`auth/account`);
 * a school account's placeholder address has no mailbox to verify.
 */
const verifiedEmail = (user: UsersDoc) =>
  isLoginAddress(user.email) ? Option.none() : Option.some(user.email);

/**
 * Binds the invited Person to the account and accepts the invite, unless the
 * Person is not waiting any more, the account already holds a Person in the
 * tenant, the tenant is suspended, which refuses every write, the invite has
 * reached its expiry, or the tenant's email domains admit the address or the
 * hosted domains of the account's Google sign-ins not: then the invite stays as
 * it is for the school to resolve.
 */
const claim = Effect.fn("tenancy.claims.claim")(function* (
  invite: TenantInvitesDoc,
  userId: GenericId.GenericId<"users">,
  hostedDomains: readonly Option.Option<string>[]
) {
  const reader = yield* DatabaseReader;
  const writer = yield* DatabaseWriter;
  const person = yield* reader
    .table(tenantPeopleTable)
    .get(invite.personId)
    .pipe(Effect.orDie);
  const tenant = yield* reader
    .table(tenantsTable)
    .get(invite.tenantId)
    .pipe(Effect.orDie);
  const held = yield* reader
    .table(tenantPeopleTable)
    .get("by_tenantId_and_account_userId", invite.tenantId, userId)
    .pipe(
      Effect.asSome,
      Effect.catchTag("GetByIndexFailure", () => Effect.succeedNone),
      Effect.orDie
    );
  const at = yield* Clock.currentTimeMillis;
  if (
    tenant.status !== "active" ||
    person.status !== "active" ||
    person.account.state !== "unclaimed" ||
    Option.isSome(held) ||
    invite.expiresAt <= at ||
    !admitsAddress(tenant.policies, invite.channel.email) ||
    !admitsHostedDomains(tenant.policies, hostedDomains)
  ) {
    return;
  }
  const account: ClaimedAccount = {
    claimedAt: at,
    method: "invite",
    state: "claimed",
    userId,
  };
  const state: typeof InviteState.Type = { at, status: "accepted", userId };
  yield* bindPerson(person, account);
  yield* writer
    .table(tenantInvitesTable)
    .replace(
      invite._id,
      Struct.assign(Struct.omit(invite, ["_creationTime", "_id"]), { state })
    )
    .pipe(Effect.orDie);
  yield* personAuthority.record(systemActor, person, {
    method: "invite",
    type: "person.claimed",
  });
});

/**
 * Claims one page of the pending invites that name the account's verified
 * address, then schedules the next page, so an account invited to many schools
 * joins them all. An account that is being deleted, or whose address Google
 * has not verified, claims nothing. The hosted domains of the account's Google
 * identities are read once: a person holds one row for each identity.
 */
const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("tenancy.claims.run")(function* ({ cursor, userId }) {
    const reader = yield* DatabaseReader;
    const user = yield* reader
      .table(usersTable)
      .get(userId)
      .pipe(
        Effect.asSome,
        Effect.catchTag("GetByIdFailure", () => Effect.succeedNone),
        Effect.orDie
      );
    if (Option.isNone(user) || isAccountDeletionPending(user.value)) {
      return null;
    }
    const email = verifiedEmail(user.value);
    if (Option.isNone(email)) {
      return null;
    }
    const googleAccounts = yield* reader
      .table(googleAccountsTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .collect()
      .pipe(Effect.orDie);
    const hostedDomains = Arr.map(googleAccounts, (account) =>
      Option.fromUndefinedOr(account.hostedDomain)
    );
    const page = yield* reader
      .table(tenantInvitesTable)
      .index("by_channel_email_and_state_status", (query) =>
        query.eq("channel.email", email.value).eq("state.status", "pending")
      )
      .paginate({ cursor, numItems: CLAIM_PAGE_SIZE })
      .pipe(Effect.orDie);
    yield* Effect.forEach(
      page.page,
      (invite) => claim(invite, userId, hostedDomains),
      { discard: true }
    );
    if (!page.isDone) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        tenancyInternal.claims.run,
        { cursor: page.continueCursor, userId }
      );
    }
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  GroupImpl.finalize
);
