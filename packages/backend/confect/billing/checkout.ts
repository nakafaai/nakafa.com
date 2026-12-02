import type { Docs } from "@repo/backend/confect/_generated/docs";
import billingInternal from "@repo/backend/confect/_generated/refs/billing.server";
import {
  ActionCtx as ActionCtxService,
  MutationRunner,
} from "@repo/backend/confect/_generated/services";
import { isAccountDeletionPending } from "@repo/backend/confect/auth/deletion/state";
import {
  accountUnavailableCode,
  accountUnavailableMessage,
} from "@repo/backend/confect/auth/spec";
import type { BillingCurrency } from "@repo/backend/confect/billing/catalog";
import { ensureProviderCustomer } from "@repo/backend/confect/billing/customer";
import {
  checkoutLocaleValidator,
  getPolarCheckoutLocale,
  polarCheckoutLocaleValidator,
} from "@repo/backend/confect/billing/locale";
import { PolarServer } from "@repo/backend/confect/billing/polar/catalog";
import { readPolarServer } from "@repo/backend/confect/billing/polar/client";
import { polarGateway } from "@repo/backend/confect/billing/polar/live";
import type { PolarCheckoutError } from "@repo/backend/confect/billing/polar/spec";
import {
  PolarCheckoutError as PolarCheckoutFailure,
  polarCheckoutErrorCode,
} from "@repo/backend/confect/billing/polar/spec";
import type {
  BillingUrl,
  CheckoutAdmission,
  CheckoutRequestInput,
  CheckoutSessionIoError,
} from "@repo/backend/confect/billing/spec";
import {
  CheckoutUnavailable,
  checkoutSessionIoError,
  InvalidCheckoutSuccessUrl,
  invalidCheckoutSuccessUrlCode,
} from "@repo/backend/confect/billing/spec";
import { readSiteUrls } from "@repo/backend/confect/site/config";
import { Array as Arr, Clock, Effect, flow, Schema } from "effect";

type CheckoutAdmissionUser = Parameters<typeof isAccountDeletionPending>[0];

const invalidSuccessUrl = (message: string) =>
  new InvalidCheckoutSuccessUrl({
    code: invalidCheckoutSuccessUrlCode,
    message,
  });

/** A checkout request once it is checked: the Polar server, the Polar language, and the return URL. */
const validCheckoutRequestValidator = Schema.Struct({
  locale: checkoutLocaleValidator,
  polarLocale: polarCheckoutLocaleValidator,
  server: PolarServer,
  successUrl: Schema.String,
});

type ValidCheckoutRequest = typeof validCheckoutRequestValidator.Type;

/** Validates the redirect a caller controls before Polar is contacted. The success URL stays on a site of this deployment. */
export const validateCheckoutRequest = Effect.fn(
  "billing.checkout.validateRequest"
)(function* (input: CheckoutRequestInput) {
  const sites = yield* readSiteUrls();
  const server = yield* readPolarServer().pipe(
    Effect.mapError(
      () =>
        new PolarCheckoutFailure({
          code: polarCheckoutErrorCode,
          message: "Failed to create checkout session.",
        })
    )
  );
  const successUrl = yield* Effect.try({
    try: () => new URL(input.successUrl),
    catch: () =>
      invalidSuccessUrl("Checkout success URL must be a valid absolute URL."),
  });
  if (!Arr.some(sites, (site) => site.origin === successUrl.origin)) {
    return yield* invalidSuccessUrl(
      "Checkout success URL must stay on a site of this deployment."
    );
  }
  return {
    locale: input.locale,
    polarLocale: getPolarCheckoutLocale(input.locale),
    server,
    successUrl: input.successUrl,
  } satisfies ValidCheckoutRequest;
});

/** Revalidates account access after Polar IO without gating sales on analytics. */
export const admitCheckoutProgram = Effect.fn("billing.checkout.admitCheckout")(
  function* <R>(operations: {
    readonly captureEvent: () => Effect.Effect<void, never, R>;
    readonly loadUser: () => Effect.Effect<
      CheckoutAdmissionUser | null,
      CheckoutSessionIoError,
      R
    >;
  }) {
    const user = yield* operations.loadUser();
    if (!user || isAccountDeletionPending(user)) {
      return { kind: "unavailable" } satisfies CheckoutAdmission;
    }
    yield* operations.captureEvent();
    return { kind: "admitted" } satisfies CheckoutAdmission;
  }
);

/**
 * Returns the Polar checkout only if the account is still admitted once Polar has
 * answered. A deletion that starts during the Polar call withholds the checkout.
 */
const createAdmittedCheckoutSession = Effect.fn(
  "billing.checkout.createAdmittedSession"
)(function* (operations: {
  readonly admitCheckout: Effect.Effect<
    CheckoutAdmission,
    CheckoutSessionIoError
  >;
  readonly createCheckout: Effect.Effect<BillingUrl, PolarCheckoutError>;
}) {
  const checkout = yield* operations.createCheckout;
  const admission = yield* operations.admitCheckout;
  if (admission.kind === "unavailable") {
    return yield* new CheckoutUnavailable({
      code: accountUnavailableCode,
      message: accountUnavailableMessage,
    });
  }
  return checkout;
});

/**
 * Starts one hosted Polar checkout for a learner's personal account. The
 * checkout is admitted again once Polar has answered, so a deletion that starts
 * meanwhile withholds it. `requiresPro` also withholds it when Pro ended meanwhile.
 */
export const createLearnerCheckout = Effect.fn(
  "billing.checkout.createLearnerCheckout"
)(function* (input: {
  readonly amountMinor: number;
  readonly appUserId: Docs["users"]["_id"];
  readonly currency: BillingCurrency;
  readonly plan: "pro" | "topup";
  readonly productIds: readonly string[];
  readonly request: ValidCheckoutRequest;
  readonly requiresPro: boolean;
}) {
  const ctx = yield* ActionCtxService;
  const { runMutation } = yield* MutationRunner;
  const { request } = input;
  const requestMetadata = yield* Effect.tryPromise({
    try: () => ctx.meta.getRequestMetadata(),
    catch: checkoutSessionIoError,
  });
  const customerId = yield* ensureProviderCustomer(input.appUserId);
  const checkout = yield* createAdmittedCheckoutSession({
    createCheckout: polarGateway.createCheckoutSession({
      customerId,
      customerIpAddress: requestMetadata.ip,
      locale: request.polarLocale,
      productIds: input.productIds,
      successUrl: request.successUrl,
    }),
    admitCheckout: Clock.currentTimeMillis.pipe(
      Effect.flatMap((timestamp) =>
        runMutation(billingInternal.checkout.admitCheckout, {
          event: {
            name: "checkout started",
            properties: {
              checkout_locale: request.polarLocale,
              customer_ip_available: requestMetadata.ip !== null,
              locale: request.locale,
              product_count: input.productIds.length,
              product_id: Arr.join(input.productIds, ","),
              rail: "polar",
            },
          },
          initiated: {
            name: "checkout initiated",
            properties: {
              amount_minor: input.amountMinor,
              currency: input.currency,
              plan: input.plan,
              rail: "polar",
            },
          },
          requiresPro: input.requiresPro,
          timestamp,
          userId: input.appUserId,
        })
      ),
      Effect.mapError(checkoutSessionIoError),
      Effect.catchDefect(flow(checkoutSessionIoError, Effect.fail))
    ),
  });
  return { url: checkout.url };
});
