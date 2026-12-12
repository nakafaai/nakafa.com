import type { Docs } from "@repo/backend/confect/_generated/docs";
import { Id as IdSchema } from "@repo/backend/confect/_generated/id";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import billingPaymentsTable from "@repo/backend/confect/_generated/tables/billingPayments";
import { findAccount } from "@repo/backend/confect/billing/accounts";
import type { billingPaymentValidator } from "@repo/backend/confect/billing/schema";
import { BillingRail } from "@repo/backend/confect/billing/schema";
import { Array as Arr, Effect, Option, Order, Schema } from "effect";

type BillingPaymentInput = typeof billingPaymentValidator.Type;

/** Whether a payment was written now, moved forward to a newer provider state, or was already held. */
const PaymentRecorded = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("recorded"),
    paymentId: IdSchema("billingPayments"),
  }),
  Schema.Struct({
    kind: Schema.Literal("updated"),
    paymentId: IdSchema("billingPayments"),
  }),
  Schema.Struct({
    kind: Schema.Literal("duplicate"),
    paymentId: IdSchema("billingPayments"),
  }),
]).pipe(Schema.toTaggedUnion("kind"));
type PaymentRecorded = typeof PaymentRecorded.Type;

/**
 * Records one payment that arrived. The provider's payment ID is unique per
 * rail, so a payment a webhook delivers twice is written once. A later provider
 * state of a stored payment (a refund, or a failure that turns into a success)
 * moves the row forward. An equal or older state changes nothing, so the status
 * only moves forward in provider time.
 */
export const recordPayment = Effect.fn("billing.payments.record")(function* (
  payment: BillingPaymentInput
) {
  const reader = yield* DatabaseReader;
  const existing = yield* reader
    .table(billingPaymentsTable)
    .index("by_rail_and_providerPaymentId", (query) =>
      query
        .eq("rail", payment.rail)
        .eq("providerPaymentId", payment.providerPaymentId)
    )
    .first()
    .pipe(Effect.orDie);
  const writer = yield* DatabaseWriter;
  if (Option.isNone(existing)) {
    const paymentId = yield* writer
      .table(billingPaymentsTable)
      .insert(payment)
      .pipe(Effect.orDie);
    return { kind: "recorded", paymentId } satisfies PaymentRecorded;
  }
  if (payment.providerUpdatedAt <= existing.value.providerUpdatedAt) {
    return {
      kind: "duplicate",
      paymentId: existing.value._id,
    } satisfies PaymentRecorded;
  }
  // The time the money arrived is kept as first stored; only the state moves.
  yield* writer
    .table(billingPaymentsTable)
    .replace(existing.value._id, {
      ...payment,
      paidAt: existing.value.paidAt,
    })
    .pipe(Effect.orDie);
  return {
    kind: "updated",
    paymentId: existing.value._id,
  } satisfies PaymentRecorded;
});

/** The most payments the history lists: ten years of monthly renewals, the newest of a learner's personal accounts. */
const PAYMENT_HISTORY_LIMIT = 120;

/** The learner's personal billing accounts, on every rail that holds one. */
const personalAccounts = Effect.fn("billing.payments.personalAccounts")(
  function* (userId: Docs["users"]["_id"]) {
    const accounts = yield* Effect.forEach(BillingRail.literals, (rail) =>
      findAccount({ kind: "personal", userId }, rail)
    );
    return Arr.getSomes(accounts);
  }
);

/** Whether the learner ever paid on a personal account, so the settings hold their payments. */
export const hasPersonalPayment = Effect.fn("billing.payments.hasPersonal")(
  function* (userId: Docs["users"]["_id"]) {
    const reader = yield* DatabaseReader;
    const firsts = yield* Effect.forEach(
      yield* personalAccounts(userId),
      (account) =>
        reader
          .table(billingPaymentsTable)
          .index("by_accountId_and_paidAt", (query) =>
            query.eq("accountId", account._id)
          )
          .first()
          .pipe(Effect.orDie)
    );
    return Arr.some(firsts, Option.isSome);
  }
);

/**
 * The newest payments a learner made on their personal accounts that went
 * through, newest first: what each paid for, how much in which currency, when,
 * and through which rail. The settings list them as the learner's receipts.
 */
export const readRecentPayments = Effect.fn("billing.payments.readRecent")(
  function* (userId: Docs["users"]["_id"]) {
    const reader = yield* DatabaseReader;
    const payments = yield* Effect.forEach(
      yield* personalAccounts(userId),
      (account) =>
        reader
          .table(billingPaymentsTable)
          .index(
            "by_accountId_and_paidAt",
            (query) => query.eq("accountId", account._id),
            "desc"
          )
          .take(PAYMENT_HISTORY_LIMIT)
          .pipe(Effect.orDie)
    );
    const succeeded = Arr.filter(
      Arr.flatten(payments),
      (payment) => payment.status === "succeeded"
    );
    const newest = Arr.sort(
      succeeded,
      Order.mapInput(
        Order.flip(Order.Number),
        (payment: (typeof succeeded)[number]) => payment.paidAt
      )
    );
    return Arr.map(Arr.take(newest, PAYMENT_HISTORY_LIMIT), (payment) => ({
      amount: payment.amount,
      currency: payment.currency,
      id: payment._id,
      kind: payment.kind,
      paidAt: payment.paidAt,
      rail: payment.rail,
    }));
  }
);
