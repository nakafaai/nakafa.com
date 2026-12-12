import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DocumentIds,
} from "@repo/backend/confect/_generated/services";
import billingAccountsTable from "@repo/backend/confect/_generated/tables/billingAccounts";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { captureProductEvent } from "@repo/backend/confect/analytics/capture";
import { isAccountDeletionPending } from "@repo/backend/confect/auth/deletion/state";
import {
  ensureAccount,
  recordProviderCustomer,
} from "@repo/backend/confect/billing/accounts";
import { admitCheckoutProgram } from "@repo/backend/confect/billing/checkout";
import spec from "@repo/backend/confect/billing/checkout.spec";
import { hasActiveProGrant } from "@repo/backend/confect/billing/grants";
import { proHoldingOf } from "@repo/backend/confect/billing/holding";
import { UNKNOWN_COUNTRY } from "@repo/backend/confect/billing/route";
import { checkoutSessionIoError } from "@repo/backend/confect/billing/spec";
import { currencyOfCountry } from "@repo/backend/confect/country/registry";
import { isLoginAddress } from "@repo/backend/confect/identity/address";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import { Clock, Effect, flow, Layer, Option } from "effect";

const openAccount = FunctionImpl.make(
  spec,
  "openAccount",
  Effect.fn("billing.checkout.openAccount")(function* (args) {
    const reader = yield* DatabaseReader;
    const user = yield* reader
      .table(usersTable)
      .get(args.userId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (user === null || isAccountDeletionPending(user)) {
      return { kind: "unavailable" as const };
    }
    const accountId = yield* ensureAccount({
      owner: { kind: "personal", userId: args.userId },
      rail: "polar",
      country: UNKNOWN_COUNTRY,
      currency: currencyOfCountry(UNKNOWN_COUNTRY),
    });
    // The account was just ensured, so reading it back always finds the row.
    const account = yield* reader
      .table(billingAccountsTable)
      .get(accountId)
      .pipe(Effect.orDie);
    return {
      kind: "open" as const,
      accountId,
      email: user.email,
      name: user.name,
      providerCustomerId: account.providerCustomerId,
    };
  })
);

const recordCustomer = FunctionImpl.make(
  spec,
  "recordCustomer",
  Effect.fn("billing.checkout.recordCustomer")(function* (args) {
    yield* recordProviderCustomer(args.accountId, args.providerCustomerId);
    return null;
  })
);

const admitCheckout = FunctionImpl.make(
  spec,
  "admitCheckout",
  Effect.fn("billing.checkout.admit")(function* (args) {
    const reader = yield* DatabaseReader;
    const now = yield* Clock.currentTimeMillis;
    // A pack's checkout is withheld when the Pro grant ended during Polar's answer.
    const holdsRequiredPlan = args.requiresPro
      ? yield* hasActiveProGrant(args.userId, now)
      : true;
    if (!holdsRequiredPlan) {
      return { kind: "unavailable" as const };
    }
    return yield* admitCheckoutProgram({
      captureEvent: () => {
        const timing =
          args.timestamp === undefined ? {} : { timestamp: args.timestamp };
        return Effect.all([
          captureProductEvent({ event: args.event, ...timing }),
          captureProductEvent({ event: args.initiated, ...timing }),
        ]).pipe(Effect.asVoid);
      },
      loadUser: Effect.fn("billing.checkout.loadAdmissionUser")(
        function* () {
          return yield* reader
            .table(usersTable)
            .get(args.userId)
            .pipe(
              Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
              Effect.orDie
            );
        },
        Effect.catchDefect(flow(checkoutSessionIoError, Effect.fail))
      ),
    });
  })
);

/**
 * Whether a user may take over the Polar customer that already holds their email address,
 * named by its external ID, which is the user's id. A customer under the user's own ID is
 * theirs. Any other one only an account with a mailbox may claim, and only when no Nakafa user
 * holds it: one Polar has no external ID for, or one left by an account that no longer exists.
 * Every Nakafa address with a mailbox is one Google verified (`auth/account`), and Polar's
 * portal opens a customer to whoever reads its mailbox, so the owner of that mailbox gains
 * nothing Polar would not show them.
 */
const mayAdoptCustomer = FunctionImpl.make(
  spec,
  "mayAdoptCustomer",
  Effect.fn("billing.checkout.mayAdoptCustomer")(function* (args) {
    const reader = yield* DatabaseReader;
    const user = yield* reader
      .table(usersTable)
      .get(args.userId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (user === null || isAccountDeletionPending(user)) {
      return false;
    }
    if (args.externalId === user._id) {
      return true;
    }
    if (isLoginAddress(user.email)) {
      return false;
    }
    if (args.externalId === null) {
      return true;
    }
    const holderId = yield* (yield* DocumentIds).parse(
      "users",
      args.externalId
    );
    if (Option.isNone(holderId)) {
      return true;
    }
    const holder = yield* reader
      .table(usersTable)
      .get(holderId.value)
      .pipe(Effect.option);
    return Option.isNone(holder);
  })
);

const proHolding = FunctionImpl.make(
  spec,
  "proHolding",
  Effect.fn("billing.checkout.proHoldingQuery")(function* (args) {
    return yield* proHoldingOf(args.userId, yield* Clock.currentTimeMillis);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(openAccount),
  Layer.provide(recordCustomer),
  Layer.provide(admitCheckout),
  Layer.provide(mayAdoptCustomer),
  Layer.provide(proHolding),
  Layer.provide(atomic),
  GroupImpl.finalize
);
