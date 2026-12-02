import { QueryResult, useQuery } from "@confect/react";
import { Diamond02Icon } from "@hugeicons/core-free-icons";
import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import billingRefs from "@repo/backend/confect/_generated/refs/billing";
import { Button } from "@repo/design-system/components/ui/button";
import { Spinner } from "@repo/design-system/components/ui/spinner";
import { toast } from "@repo/design-system/lib/toast/notify";
import { localizeInternalHref } from "@repo/internationalization/src/href";
import { useNavigate } from "@tanstack/react-router";
import type { ConvexReactClient } from "convex/react";
import { ConvexProvider, useConvex } from "convex/react";
import { Effect, Option } from "effect";
import { useEffect, useEffectEvent, useRef, useTransition } from "react";
import { useLocale, useTranslations } from "use-intl";
import { ProOfferDialog } from "@/components/billing/offers";
import {
  usePricingButtonVariant,
  usePricingPress,
} from "@/components/marketing/about/pricing/action";
import { reportClientException } from "@/lib/analytics/client";
import { googleReturnAddress } from "@/lib/auth/return";
import { startGoogleSignIn } from "@/lib/auth/signin";
import { useBillingNavigation } from "@/lib/billing/checkout";
import {
  PRICING_PRO_INTENT_PATH,
  readCheckoutIntent,
  stripCheckoutIntent,
} from "@/lib/billing/intent";
import { isActiveLocale } from "@/lib/i18n/active";
import { useViewer } from "@/lib/identity/client";

/**
 * The signed-in billing action. It mounts its own island around the page's one
 * Convex client, so every query and action it runs shares that client.
 */
export function BillingButton({ client }: { client: ConvexReactClient }) {
  return (
    <ConvexProvider client={client}>
      <BillingAction />
    </ConvexProvider>
  );
}

/**
 * Opens the checkout, or where the learner's plan is managed: Polar's portal for
 * a Polar plan, the billing settings for a plan Xendit bills. A pass holder is
 * offered only passes, which extend the pass.
 */
function BillingAction() {
  const variant = usePricingButtonVariant();
  const locale = useLocale();
  const navigate = useNavigate();
  const t = useTranslations("Pricing");
  const convex = useConvex();
  const currentUser = useViewer((state) => state.account);
  const isIdentityPending = useViewer((state) => state.isPending);
  const billing = useBillingNavigation();
  const [isAuthPending, startAuthTransition] = useTransition();
  const { hold, isHeld, release } = usePricingPress();
  const resumedIntent = useRef(false);
  const surface = variant === "default" ? "pricing" : "landing-pricing";

  const overview = useQuery(
    billingRefs.queries.overview,
    currentUser ? {} : "skip"
  );
  if (QueryResult.isFailure(overview)) {
    throw overview.error;
  }
  const overviewResolved = QueryResult.isSuccess(overview);
  const subscription = overviewResolved ? overview.value.subscription : null;
  const holdsPass = overviewResolved && overview.value.pass !== null;
  const billingReady = !currentUser || overviewResolved;

  const openBillingFlow = () => {
    if (!isActiveLocale(locale)) {
      return;
    }

    if (!currentUser) {
      startAuthTransition(async () => {
        const started = await Effect.runPromise(
          startGoogleSignIn(
            convex,
            googleReturnAddress({
              intent: PRICING_PRO_INTENT_PATH,
              locale,
              origin: window.location.origin,
              school: Option.none(),
            })
          ).pipe(
            Effect.tapError((error) =>
              reportClientException(error, {
                source: "pricing-google-sign-in",
              })
            ),
            Effect.isSuccess
          )
        );
        if (!started) {
          toast.error({
            description: "provider-error.description",
            title: "provider-error.title",
          });
        }
      });
      return;
    }

    // Polar's portal manages a Polar plan; a plan Xendit bills is managed in the settings.
    if (subscription?.rail === "polar") {
      billing.openPortal({
        source: "pricing-portal",
      });
      return;
    }
    if (subscription?.rail === "xendit") {
      navigate({
        href: localizeInternalHref("/user/settings/subscriptions", locale),
      });
      return;
    }

    billing.openCheckout({
      locale,
      passesOnly: holdsPass,
      source: "pricing-checkout",
      surface,
    });
  };
  const handleBilling = () => {
    if (!isActiveLocale(locale)) {
      return;
    }
    captureFunnelEvent({
      name: "marketing cta clicked",
      properties: { cta: "pro-upgrade", locale, surface },
    });
    openBillingFlow();
  };
  // A signed-in learner without a plan reads the offers as soon as they point at the button.
  const warmBilling = () => {
    if (currentUser && subscription === null && overviewResolved) {
      billing.warmCheckout({ passesOnly: holdsPass });
    }
  };
  const isPending = billing.isPending || isAuthPending;
  const isWaiting = isIdentityPending || !billingReady;
  // The button rests on its own icon while the page reads the learner's plan. A press in that
  // moment turns the icon into the loader and is answered once the read arrives.
  const answerPress = useEffectEvent(() => {
    release();
    handleBilling();
  });
  useEffect(() => {
    if (isHeld && !isWaiting) {
      answerPress();
    }
  }, [isHeld, isWaiting]);
  const resumeCheckout = useEffectEvent(() => {
    window.history.replaceState(
      window.history.state,
      "",
      stripCheckoutIntent(window.location.href)
    );
    openBillingFlow();
  });
  // A visitor who signed in from "Get Pro" returns to `/pricing?checkout=pro` and resumes checkout at once.
  useEffect(() => {
    if (
      variant !== "default" ||
      resumedIntent.current ||
      isWaiting ||
      !currentUser
    ) {
      return;
    }
    if (Option.isSome(readCheckoutIntent(window.location.search))) {
      resumedIntent.current = true;
      resumeCheckout();
    }
  }, [currentUser, isWaiting, variant]);

  return (
    <>
      <Button
        className="w-full"
        disabled={isPending || !isActiveLocale(locale)}
        onClick={isWaiting ? hold : handleBilling}
        onFocus={warmBilling}
        onPointerEnter={warmBilling}
        variant={variant}
      >
        <Spinner icon={Diamond02Icon} isLoading={isPending || isHeld} />
        {t("pro-cta")}
      </Button>
      <ProOfferDialog
        choose={billing.chooseOffer}
        dismiss={billing.dismissChoice}
        isPending={billing.isPending}
        offers={billing.choice?.offers ?? null}
      />
    </>
  );
}
