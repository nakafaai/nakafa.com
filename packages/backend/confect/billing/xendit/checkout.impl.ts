import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import billingAccountsTable from "@repo/backend/confect/_generated/tables/billingAccounts";
import billingCheckoutsTable from "@repo/backend/confect/_generated/tables/billingCheckouts";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { captureProductEvent } from "@repo/backend/confect/analytics/capture";
import { isAccountDeletionPending } from "@repo/backend/confect/auth/deletion/state";
import {
  accountUnavailableCode,
  accountUnavailableMessage,
} from "@repo/backend/confect/auth/spec";
import { ensureAccount } from "@repo/backend/confect/billing/accounts";
import { CheckoutUnavailable } from "@repo/backend/confect/billing/spec";
import spec from "@repo/backend/confect/billing/xendit/checkout.spec";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import { Array as Arr, Clock, Duration, Effect, Layer, Option } from "effect";

/** An open session is reopened only while it has this long left, so the learner has time to pay on it. */
const REOPEN_MARGIN_MS = Duration.toMillis(Duration.minutes(10));

/** The most open checkouts of one account read at once. A learner opens a few at most, and each closes within the hour. */
const OPEN_CHECKOUT_LIMIT = 10;

/** The user a checkout is for, while the account may still buy: one being deleted or gone withholds it. */
const readBuyer = Effect.fn("billing.xendit.checkout.readBuyer")(function* (
  userId: Docs["users"]["_id"]
) {
  const user = yield* (yield* DatabaseReader)
    .table(usersTable)
    .get(userId)
    .pipe(
      Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
      Effect.orDie
    );
  if (user === null || isAccountDeletionPending(user)) {
    return yield* new CheckoutUnavailable({
      code: accountUnavailableCode,
      message: accountUnavailableMessage,
    });
  }
  return user;
});

const prepare = FunctionImpl.make(
  spec,
  "prepare",
  Effect.fn("billing.xendit.checkout.prepare")(function* (args) {
    const user = yield* readBuyer(args.userId);
    const reader = yield* DatabaseReader;
    const accountId = yield* ensureAccount({
      owner: { kind: "personal", userId: args.userId },
      rail: "xendit",
      country: "ID",
      currency: "IDR",
    });
    // The account was just ensured, so reading it back always finds the row.
    const account = yield* reader
      .table(billingAccountsTable)
      .get(accountId)
      .pipe(Effect.orDie);
    const now = yield* Clock.currentTimeMillis;
    const open = yield* reader
      .table(billingCheckoutsTable)
      .index("by_accountId_and_status", (query) =>
        query.eq("accountId", accountId).eq("status", "open")
      )
      .take(OPEN_CHECKOUT_LIMIT)
      .pipe(Effect.orDie);
    const reopened = Arr.findFirst(
      open,
      (checkout) =>
        checkout.offer === args.offer &&
        checkout.expiresAt - now >= REOPEN_MARGIN_MS
    );
    return {
      accountId,
      email: user.email,
      name: user.name,
      providerCustomerId: account.providerCustomerId,
      openUrl: reopened.pipe(
        Option.map((checkout) => checkout.url),
        Option.getOrNull
      ),
    };
  })
);

/**
 * Records the session Xendit opened while the account may still buy: its
 * checkout row, which the session's webhook completes or expires. The monthly
 * plan's subscription starts once its first month is paid.
 */
const admit = FunctionImpl.make(
  spec,
  "admit",
  Effect.fn("billing.xendit.checkout.admit")(function* (args) {
    yield* readBuyer(args.userId);
    const now = yield* Clock.currentTimeMillis;
    yield* (yield* DatabaseWriter)
      .table(billingCheckoutsTable)
      .insert({
        accountId: args.accountId,
        offer: args.offer,
        rail: "xendit",
        sessionId: args.session.sessionId,
        url: args.session.url,
        status: "open",
        openedAt: now,
        expiresAt: args.session.expiresAt,
        locale: args.locale,
        invoiceId: null,
      })
      .pipe(Effect.orDie);
    yield* Effect.all([
      captureProductEvent({
        event: args.event,
        timestamp: now,
      }),
      captureProductEvent({
        event: args.initiated,
        timestamp: now,
      }),
    ]);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(prepare),
  Layer.provide(admit),
  Layer.provide(atomic),
  GroupImpl.finalize
);
