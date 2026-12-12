import type { Docs } from "@repo/backend/confect/_generated/docs";
import billingInternal from "@repo/backend/confect/_generated/refs/billing.server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import billingAccountsTable from "@repo/backend/confect/_generated/tables/billingAccounts";
import billingCheckoutsTable from "@repo/backend/confect/_generated/tables/billingCheckouts";
import billingGrantsTable from "@repo/backend/confect/_generated/tables/billingGrants";
import {
  billingOffer,
  billingOfferPrice,
} from "@repo/backend/confect/billing/catalog";
import {
  latestPersonalGrant,
  scheduleProjection,
  syncSubscriptionGrant,
} from "@repo/backend/confect/billing/grants";
import { recordPayment } from "@repo/backend/confect/billing/payments";
import {
  BillingRowMissing,
  RailMismatch,
} from "@repo/backend/confect/billing/spec";
import { applySubscriptionState } from "@repo/backend/confect/billing/subscriptions";
import { applyTopUpPaid } from "@repo/backend/confect/billing/topup";
import { XenditSessionEvent } from "@repo/backend/confect/billing/xendit/contract";
import {
  applyInvoiceSessionPaid,
  clearInvoiceLink,
} from "@repo/backend/confect/billing/xendit/invoice";
import { renewalAnchor } from "@repo/backend/confect/billing/xendit/renewal";
import {
  Array as Arr,
  Clock,
  DateTime,
  Duration,
  Effect,
  Option,
  Schema,
} from "effect";

const decodeSession = Schema.decodeUnknownOption(XenditSessionEvent);

/** The checkout a Xendit session belongs to, while it stands in one of `statuses`. */
const readCheckout = Effect.fn("billing.xendit.session.readCheckout")(
  function* (
    sessionId: string,
    statuses: readonly Docs["billingCheckouts"]["status"][]
  ) {
    const checkout = yield* (yield* DatabaseReader)
      .table(billingCheckoutsTable)
      .index("by_rail_and_sessionId", (query) =>
        query.eq("rail", "xendit").eq("sessionId", sessionId)
      )
      .first()
      .pipe(Effect.orDie);
    return Option.filter(checkout, (row) => Arr.contains(statuses, row.status));
  }
);

/** The account of a checkout, which a Xendit session can only name when it is a Xendit account. */
const readXenditAccount = Effect.fn("billing.xendit.session.readAccount")(
  function* (accountId: Docs["billingAccounts"]["_id"]) {
    const account = yield* (yield* DatabaseReader)
      .table(billingAccountsTable)
      .get(accountId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (account === null) {
      return yield* new BillingRowMissing({
        table: "billingAccounts",
        message: `Account ${accountId} is gone.`,
      });
    }
    if (account.rail !== "xendit") {
      return yield* new RailMismatch({
        rail: account.rail,
        message: `Account ${accountId} is on ${account.rail}, not xendit.`,
      });
    }
    return account;
  }
);

/** How long before a pass ends its owner is reminded, in the language they bought it in. */
const PASS_REMINDER_LEAD_MS = Duration.toMillis(Duration.days(3));

/**
 * Records a paid pass once, and gives its owner Pro for the offer's months from
 * the moment Nakafa learns of the payment, or from the end of the Pro they still
 * hold. Xendit names the payment once a pay
 * session completes; the session ID stands in when it does not.
 */
const applyPassPaid = Effect.fn("billing.xendit.session.passPaid")(function* (
  checkout: Docs["billingCheckouts"],
  paymentId: string
) {
  const account = yield* readXenditAccount(checkout.accountId);
  const offer = billingOffer(checkout.offer);
  const amount = billingOfferPrice(checkout.offer, account.currency);
  // Checkout opens a session only for a priced offer, so an unpriced one is a broken record.
  if (amount === null) {
    return yield* new BillingRowMissing({
      table: "billingCheckouts",
      message: `${checkout.offer} has no ${account.currency} price.`,
    });
  }
  const now = yield* Clock.currentTimeMillis;
  const recorded = yield* recordPayment({
    kind: "pass",
    accountId: account._id,
    status: "succeeded",
    amount,
    currency: account.currency,
    rail: "xendit",
    providerPaymentId: paymentId,
    providerUpdatedAt: now,
    method: "session",
    paidAt: now,
  });
  if (
    recorded.kind !== "recorded" ||
    account.owner.kind !== "personal" ||
    offer.product !== "pro"
  ) {
    return;
  }
  // A pass bought while Pro still runs starts where that Pro ends, so the learner loses no day of either.
  const start = Option.match(
    yield* latestPersonalGrant(account.owner.userId, now),
    { onNone: () => now, onSome: (grant) => Math.max(now, grant.validTo) }
  );
  const end = DateTime.makeUnsafe(start).pipe(
    DateTime.add({ months: offer.months }),
    DateTime.toEpochMillis
  );
  const grantId = yield* (yield* DatabaseWriter)
    .table(billingGrantsTable)
    .insert({
      product: "pro",
      userId: account.owner.userId,
      source: { kind: "pass", paymentId: recorded.paymentId },
      validFrom: start,
      validTo: end,
    })
    .pipe(Effect.orDie);
  yield* (yield* Scheduler).runAt(
    DateTime.makeUnsafe(Math.max(now, end - PASS_REMINDER_LEAD_MS)),
    billingInternal.reminder.delivery.deliver,
    { grantId, locale: checkout.locale }
  );
  yield* scheduleProjection(account.owner);
});

/**
 * Records a paid credit pack once and grants it to the account's owner. Xendit
 * names the payment once a pay session completes; the session ID stands in when
 * it does not.
 */
const applyPackPaid = Effect.fn("billing.xendit.session.packPaid")(function* (
  checkout: Docs["billingCheckouts"],
  paymentId: string
) {
  const account = yield* readXenditAccount(checkout.accountId);
  const amount = billingOfferPrice(checkout.offer, account.currency);
  // Checkout opens a session only for a priced offer, and only a personal account buys a pack, so anything else is a broken record.
  if (amount === null || account.owner.kind !== "personal") {
    return yield* new BillingRowMissing({
      table: "billingCheckouts",
      message: `${checkout.offer} is not a ${account.currency} pack of a learner.`,
    });
  }
  yield* applyTopUpPaid({
    accountId: account._id,
    userId: account.owner.userId,
    rail: "xendit",
    providerPaymentId: paymentId,
    amount,
    currency: account.currency,
    refundableAmount: amount,
    providerUpdatedAt: yield* Clock.currentTimeMillis,
  });
});

/**
 * Starts the subscription of a paid first month: the subscription runs until
 * its first renewal, the payment is recorded as its first cycle, Pro is granted
 * for the period, and the recurring plan that charges the saved channel opens in
 * the background, in the language of the checkout.
 */
const applyFirstMonthPaid = Effect.fn("billing.xendit.session.firstMonthPaid")(
  function* (
    checkout: Docs["billingCheckouts"],
    paymentId: string,
    tokenId: string | null
  ) {
    const account = yield* readXenditAccount(checkout.accountId);
    const amount = billingOfferPrice(checkout.offer, account.currency);
    // Checkout opens a session only for a priced offer, so an unpriced one is a broken record.
    if (amount === null) {
      return yield* new BillingRowMissing({
        table: "billingCheckouts",
        message: `${checkout.offer} has no ${account.currency} price.`,
      });
    }
    const now = yield* Clock.currentTimeMillis;
    const { subscriptionId } = yield* applySubscriptionState({
      accountId: account._id,
      offer: checkout.offer,
      quantity: 1,
      status: "active",
      currentPeriodStart: now,
      currentPeriodEnd: DateTime.toEpochMillis(
        renewalAnchor(now, billingOffer(checkout.offer).months)
      ),
      cancelAtPeriodEnd: false,
      provider: { kind: "xendit", planId: null, tokenId },
      providerUpdatedAt: now,
    });
    yield* recordPayment({
      kind: "cycle",
      subscriptionId,
      accountId: account._id,
      status: "succeeded",
      amount,
      currency: account.currency,
      rail: "xendit",
      providerPaymentId: paymentId,
      providerUpdatedAt: now,
      method: "session",
      paidAt: now,
    });
    yield* syncSubscriptionGrant(subscriptionId);
    if (tokenId === null) {
      return yield* Effect.logError(
        "A first month was paid without a saved channel, so its plan cannot open",
        { subscriptionId }
      );
    }
    yield* (yield* Scheduler).runAfter(
      Duration.zero,
      billingInternal.xendit.renewal.open,
      { locale: checkout.locale, subscriptionId }
    );
  }
);

/** Marks a checkout as ended, so a redelivered session event finds nothing open. */
const closeCheckout = Effect.fn("billing.xendit.session.close")(function* (
  checkout: Docs["billingCheckouts"],
  status: "completed" | "expired"
) {
  yield* (yield* DatabaseWriter)
    .table(billingCheckoutsTable)
    .patch(checkout._id, { status })
    .pipe(Effect.orDie);
});

/**
 * A hosted session completed. A session that pays a school invoice pays the
 * invoice, and its School grant is written. A credit pack and a pass are recorded
 * and granted. The monthly plan's first month starts its subscription: the
 * payment, Pro until the first renewal, and the recurring plan that charges the
 * channel the session saved. A session whose expiry reached Nakafa first is still
 * paid: the money moved, so its checkout completes all the same.
 */
export const applySessionCompleted = Effect.fn(
  "billing.xendit.session.completed"
)(function* (data: unknown) {
  const session = decodeSession(data);
  if (Option.isNone(session)) {
    return "invalid" as const;
  }
  const checkout = yield* readCheckout(session.value.payment_session_id, [
    "open",
    "expired",
  ]);
  if (Option.isNone(checkout)) {
    return "unknownSession" as const;
  }
  const paymentId =
    session.value.payment_id ?? session.value.payment_session_id;
  if (checkout.value.invoiceId !== null) {
    yield* applyInvoiceSessionPaid(checkout.value.invoiceId, paymentId);
  } else if (billingOffer(checkout.value.offer).product === "credits") {
    yield* applyPackPaid(checkout.value, paymentId);
  } else if (billingOffer(checkout.value.offer).interval === "pass") {
    yield* applyPassPaid(checkout.value, paymentId);
  } else {
    yield* applyFirstMonthPaid(
      checkout.value,
      paymentId,
      session.value.payment_token_id ?? null
    );
  }
  yield* closeCheckout(checkout.value, "completed");
  return "applied" as const;
});

/**
 * A hosted session closed unpaid. Its checkout ends, and an invoice it was
 * opened for loses its payment link; nothing else was ever written for it.
 */
export const applySessionExpired = Effect.fn("billing.xendit.session.expired")(
  function* (data: unknown) {
    const session = decodeSession(data);
    if (Option.isNone(session)) {
      return "invalid" as const;
    }
    const checkout = yield* readCheckout(session.value.payment_session_id, [
      "open",
    ]);
    if (Option.isNone(checkout)) {
      return "unknownSession" as const;
    }
    if (checkout.value.invoiceId !== null) {
      yield* clearInvoiceLink(checkout.value.invoiceId);
    }
    yield* closeCheckout(checkout.value, "expired");
    return "applied" as const;
  }
);
