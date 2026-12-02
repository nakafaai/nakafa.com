import { checkoutInitiatedEventSchema } from "@repo/analytics/posthog/funnel";
import { Id as IdSchema } from "@repo/backend/confect/_generated/id";
import { productAnalyticsEventValidator } from "@repo/backend/confect/analytics/events";
import { accountUnavailableCode } from "@repo/backend/confect/auth/spec";
import {
  BillingCurrency,
  BillingOfferKey,
} from "@repo/backend/confect/billing/catalog";
import { checkoutLocaleValidator } from "@repo/backend/confect/billing/locale";
import { publicFailure } from "@repo/backend/confect/failure";
import { Schema } from "effect";

/** The billing state could not be read or changed safely. */
export class BillingStateError extends Schema.TaggedError<
  BillingStateError,
  { readonly brand: unique symbol }
>()("BillingStateError", {
  code: Schema.Literal("BILLING_STATE_FAILED"),
  message: Schema.Literal("Unable to read or update billing state."),
}) {}

/** No school carries the slug an operator named, so the command has nothing to record against. */
export class TenantNotFound extends Schema.TaggedError<
  TenantNotFound,
  { readonly brand: unique symbol }
>()("TenantNotFound", {
  slug: Schema.String,
  message: Schema.String,
}) {}

/** A subscription's offer is for one kind of owner, and the account it bills names another. */
export class GrantOwnerMismatch extends Schema.TaggedError<
  GrantOwnerMismatch,
  { readonly brand: unique symbol }
>()("GrantOwnerMismatch", {
  message: Schema.String,
}) {}

/** A row the billing model points at is gone, which means an invariant broke. The write it guards does not happen. */
export class BillingRowMissing extends Schema.TaggedError<
  BillingRowMissing,
  { readonly brand: unique symbol }
>()("BillingRowMissing", {
  table: Schema.String,
  message: Schema.String,
}) {}

/** A provider event names a row on another rail than the one that sent it, so the event is not applied. */
export class RailMismatch extends Schema.TaggedError<
  RailMismatch,
  { readonly brand: unique symbol }
>()("RailMismatch", {
  rail: Schema.String,
  message: Schema.String,
}) {}

/** No invoice carries the number an operator named, so there is nothing to record a payment against. */
export class InvoiceNotFound extends Schema.TaggedError<
  InvoiceNotFound,
  { readonly brand: unique symbol }
>()("InvoiceNotFound", {
  number: Schema.String,
  message: Schema.String,
}) {}

/** A school contract ends no later than it starts, so it grants no time. */
export class ContractWindowInvalid extends Schema.TaggedError<
  ContractWindowInvalid,
  { readonly brand: unique symbol }
>()("ContractWindowInvalid", {
  contractId: Schema.String,
  message: Schema.String,
}) {}

/** Raised when Convex IO fails while recomputing one user's plan from its billing grants. */
export const planSyncIoFailedCode = "PLAN_SYNC_IO_FAILED";
export class PlanSyncIoError extends Schema.TaggedError<
  PlanSyncIoError,
  { readonly brand: unique symbol }
>()("PlanSyncIoError", {
  code: Schema.Literal(planSyncIoFailedCode),
  message: Schema.String,
}) {}

export const invalidCheckoutSuccessUrlCode = "INVALID_CHECKOUT_SUCCESS_URL";
const checkoutSessionIoErrorCode = "CHECKOUT_SESSION_IO_FAILED";

/** The learner's checkout request: the locale the page runs in, and where Polar returns the learner. */
const checkoutRequestInputValidator = Schema.Struct({
  locale: checkoutLocaleValidator,
  successUrl: Schema.String,
});
export type CheckoutRequestInput = typeof checkoutRequestInputValidator.Type;

/** The Pro offers a learner picks at checkout: the monthly subscription, or a pass paid once. */
export const ProCheckoutOffer = BillingOfferKey.pick([
  "pro.monthly",
  "pro.pass.1",
  "pro.pass.3",
  "pro.pass.12",
]);

/** What a learner pays through Xendit: a Pro offer, or a pack of Nina credits. */
export const XenditCheckoutOffer = BillingOfferKey.pick([
  ...ProCheckoutOffer.literals,
  "pro.topup",
]);

/**
 * A Pro checkout request: the offer, and the currency of the price the learner was
 * shown. The page shows rupiah exactly when the visitor is in Indonesia, so rupiah
 * routes through the Indonesia rail and any other currency goes to Polar, which
 * prices the buyer by IP.
 */
export const proCheckoutRequestInputValidator = Schema.Struct({
  ...checkoutRequestInputValidator.fields,
  offer: ProCheckoutOffer,
  currency: BillingCurrency,
});

/** A top-up checkout request: the currency of the price the learner was shown picks the rail, as a Pro checkout's does. */
export const topupCheckoutRequestInputValidator = Schema.Struct({
  ...checkoutRequestInputValidator.fields,
  currency: BillingCurrency,
});

/**
 * The arguments of the admission that revalidates a checkout once Polar has
 * answered. `requiresPro` admits only a learner whose Pro grant still runs, which
 * is what a top-up pack needs.
 */
export const checkoutAdmissionArgsValidator = Schema.Struct({
  event: productAnalyticsEventValidator,
  initiated: checkoutInitiatedEventSchema,
  requiresPro: Schema.Boolean,
  timestamp: Schema.optionalKey(Schema.Finite),
  userId: IdSchema("users"),
});

/** Whether a checkout still belongs to an account that may buy. */
export const checkoutAdmissionValidator = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("admitted") }),
  Schema.Struct({ kind: Schema.Literal("unavailable") }),
]).pipe(Schema.toTaggedUnion("kind"));
export type CheckoutAdmission = typeof checkoutAdmissionValidator.Type;

/** Raised when account revalidation withholds a newly created checkout. */
export class CheckoutUnavailable extends Schema.TaggedError<
  CheckoutUnavailable,
  { readonly brand: unique symbol }
>()("CheckoutUnavailable", {
  code: Schema.Literal(accountUnavailableCode),
  message: Schema.String,
}) {
  declare readonly code: typeof accountUnavailableCode;
  declare readonly message: string;
}

export const topupRequiresProCode = "TOPUP_REQUIRES_PRO";
/** A top-up pack is sold to a learner on Pro only, and this learner is not on Pro. */
export class TopupRequiresPro extends Schema.TaggedError<
  TopupRequiresPro,
  { readonly brand: unique symbol }
>()("TopupRequiresPro", {
  code: Schema.Literal(topupRequiresProCode),
  message: Schema.String,
}) {
  declare readonly code: typeof topupRequiresProCode;
  declare readonly message: string;
}

/** The success URL is not an absolute URL on the primary site. */
export class InvalidCheckoutSuccessUrl extends Schema.TaggedError<
  InvalidCheckoutSuccessUrl,
  { readonly brand: unique symbol }
>()("InvalidCheckoutSuccessUrl", {
  code: Schema.Literal(invalidCheckoutSuccessUrlCode),
  message: Schema.String,
}) {
  declare readonly code: typeof invalidCheckoutSuccessUrlCode;
  declare readonly message: string;
}

/** A Convex boundary failure while a checkout session is prepared. */
export class CheckoutSessionIoError extends Schema.TaggedError<
  CheckoutSessionIoError,
  { readonly brand: unique symbol }
>()("CheckoutSessionIoError", {
  code: Schema.Literal(checkoutSessionIoErrorCode),
  cause: Schema.optional(Schema.Unknown),
  message: Schema.String,
}) {
  declare readonly code: typeof checkoutSessionIoErrorCode;
  declare readonly message: string;
}
export const CheckoutSessionIoErrorWire = publicFailure(CheckoutSessionIoError);

/** Normalizes one Convex checkout boundary failure. */
export function checkoutSessionIoError(error: unknown) {
  return new CheckoutSessionIoError({
    code: checkoutSessionIoErrorCode,
    cause: error,
    message: "Failed to finish checkout session.",
  });
}

/** The billing state failure as a public Convex failure. */
export const BillingStateErrorWire = publicFailure(BillingStateError);

/** Raised when a Pro checkout is asked for while the user already holds Pro, through a grant or a subscription that is active or past due. */
export const proAlreadyHeldCode = "BILLING_PRO_ALREADY_HELD";
export class ProAlreadyHeld extends Schema.TaggedError<
  ProAlreadyHeld,
  { readonly brand: unique symbol }
>()("ProAlreadyHeld", {
  code: Schema.Literal(proAlreadyHeldCode),
  message: Schema.String,
}) {
  declare readonly code: typeof proAlreadyHeldCode;
  declare readonly message: string;
}
export const ProAlreadyHeldWire = publicFailure(ProAlreadyHeld);

/** Raised when a Xendit recurring plan could not be turned off, so the account deletion that needs it retries. */
export const xenditDeactivateErrorCode = "XENDIT_DEACTIVATE_ERROR";
export class XenditDeactivateError extends Schema.TaggedError<
  XenditDeactivateError,
  { readonly brand: unique symbol }
>()("XenditDeactivateError", {
  code: Schema.Literal(xenditDeactivateErrorCode),
  cause: Schema.optional(Schema.Unknown),
  message: Schema.String,
}) {
  declare readonly code: typeof xenditDeactivateErrorCode;
  declare readonly message: string;
}
export const XenditDeactivateErrorWire = publicFailure(XenditDeactivateError);

/** Raised when Xendit would not return a payment that bought nothing, so an operator refunds it by hand. */
export const xenditRefundErrorCode = "XENDIT_REFUND_ERROR";
export class XenditRefundError extends Schema.TaggedError<
  XenditRefundError,
  { readonly brand: unique symbol }
>()("XenditRefundError", {
  code: Schema.Literal(xenditRefundErrorCode),
  cause: Schema.optional(Schema.Unknown),
  message: Schema.String,
}) {
  declare readonly code: typeof xenditRefundErrorCode;
  declare readonly message: string;
}
export const XenditRefundErrorWire = publicFailure(XenditRefundError);

/** Raised when Xendit would not open the recurring plan of a paid first month, after every retry, so an operator opens it. */
export const xenditPlanErrorCode = "XENDIT_PLAN_ERROR";
export class XenditPlanError extends Schema.TaggedError<
  XenditPlanError,
  { readonly brand: unique symbol }
>()("XenditPlanError", {
  code: Schema.Literal(xenditPlanErrorCode),
  cause: Schema.optional(Schema.Unknown),
  message: Schema.String,
}) {
  declare readonly code: typeof xenditPlanErrorCode;
  declare readonly message: string;
}

/** Raised when the offer is not sold to this buyer now: its rail does not sell it in the buyer's currency, or Xendit is not set up on this deployment. */
export const checkoutOfferUnavailableCode = "BILLING_OFFER_UNAVAILABLE";
export class CheckoutOfferUnavailable extends Schema.TaggedError<
  CheckoutOfferUnavailable,
  { readonly brand: unique symbol }
>()("CheckoutOfferUnavailable", {
  code: Schema.Literal(checkoutOfferUnavailableCode),
  message: Schema.String,
}) {
  declare readonly code: typeof checkoutOfferUnavailableCode;
  declare readonly message: string;
}
export const CheckoutOfferUnavailableWire = publicFailure(
  CheckoutOfferUnavailable
);

/** Raised when Xendit could not open a hosted checkout, or answered with a body Nakafa cannot read. */
export const xenditCheckoutErrorCode = "XENDIT_CHECKOUT_ERROR";
export class XenditCheckoutError extends Schema.TaggedError<
  XenditCheckoutError,
  { readonly brand: unique symbol }
>()("XenditCheckoutError", {
  code: Schema.Literal(xenditCheckoutErrorCode),
  cause: Schema.optional(Schema.Unknown),
  message: Schema.String,
}) {
  declare readonly code: typeof xenditCheckoutErrorCode;
  declare readonly message: string;
}
export const XenditCheckoutErrorWire = publicFailure(XenditCheckoutError);

/** Raised when a school asks to add accounts while no paid plan runs to add them to. */
export const schoolPlanMissingCode = "SCHOOL_PLAN_MISSING";
export class SchoolPlanMissing extends Schema.TaggedError<
  SchoolPlanMissing,
  { readonly brand: unique symbol }
>()("SchoolPlanMissing", {
  code: Schema.Literal(schoolPlanMissingCode),
  message: Schema.String,
}) {
  declare readonly code: typeof schoolPlanMissingCode;
  declare readonly message: string;
}
export const SchoolPlanMissingWire = publicFailure(SchoolPlanMissing);

/** What linking a Polar customer to a Nakafa user did. Only `linked` links anything. */
export const LinkPolarCustomerOutcome = Schema.Literals([
  "linked",
  "noUser",
  "unavailable",
  "conflict",
]);
export type LinkPolarCustomerOutcome = typeof LinkPolarCustomerOutcome.Type;

/** The URL of one hosted billing page: a Polar checkout or the customer portal. */
const billingUrlValidator = Schema.Struct({
  url: Schema.String,
});
export type BillingUrl = typeof billingUrlValidator.Type;
