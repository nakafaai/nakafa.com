import { QueryResult, useQuery } from "@confect/react";
import type { Tick01Icon } from "@hugeicons/core-free-icons";
import { Coins01Icon, Diamond02Icon } from "@hugeicons/core-free-icons";
import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import billingRefs from "@repo/backend/confect/_generated/refs/billing";
import {
  getPlanCreditConfig,
  TOP_UP_PACK_CREDITS,
} from "@repo/backend/confect/credits/constants";
import { Button } from "@repo/design-system/components/ui/button";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { ResponsiveDialog } from "@repo/design-system/components/ui/responsive-dialog";
import { Spinner } from "@repo/design-system/components/ui/spinner";
import { buttonVariants } from "@repo/design-system/lib/button";
import { Array as Arr } from "effect";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "use-intl";
import { ProOfferDialog } from "@/components/billing/offers";
import {
  CurrencyBranch,
  CurrencyText,
} from "@/components/marketing/about/pricing/currency";
import { getProPricingDisplay } from "@/components/marketing/about/pricing/display";
import { PricingYearly } from "@/components/marketing/about/pricing/price";
import { useBillingNavigation } from "@/lib/billing/checkout";
import { topUpPriceText } from "@/lib/billing/topup";
import { isActiveLocale } from "@/lib/i18n/active";
import { useViewer } from "@/lib/identity/client";
import { planFeatureIcons, proPlanFeatures } from "@/lib/marketing/plan";
import { PricingCurrencySchema } from "@/lib/pricing/monthly";
import { Link } from "@/lib/routing/link";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";

/** One benefit of Pro shown inside the inline chat upgrade dialog. */
function UpgradeBenefit({
  icon,
  text,
}: {
  icon: typeof Tick01Icon;
  text: string;
}) {
  return (
    <li className="flex items-start gap-3 text-sm leading-6">
      <HugeIcons className="mt-1" icon={icon} />
      <span className="text-pretty">{text}</span>
    </li>
  );
}

/** Secondary row inside the dialog linking to full billing settings when needed. */
function BillingSettingsRow({
  hint,
  onNavigate,
  plan,
}: {
  hint: string;
  onNavigate: () => void;
  plan: "free" | "pro";
}) {
  const t = useTranslations("Ai");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm">
      <span className="text-muted-foreground">{hint}</span>
      <Link
        activeOptions={EXACT_ACTIVE_OPTIONS}
        className={buttonVariants({ size: "sm", variant: "outline" })}
        onClick={() => {
          captureFunnelEvent({
            name: "nina paywall clicked",
            properties: {
              action: "review-credits",
              plan,
              surface: "nina-chat",
            },
          });
          onNavigate();
        }}
        to="/$locale/user/settings/subscriptions"
      >
        {t("review-credits")}
      </Link>
    </div>
  );
}

/** Inline Pro upgrade dialog for Free learners who hit 0 daily Nina credits. */
function FreeCreditsDialog({
  isPending,
  onCheckout,
  onWarm,
  open,
  setOpen,
}: {
  isPending: boolean;
  onCheckout: () => void;
  onWarm: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const tAuth = useTranslations("Auth");
  const tCommon = useTranslations("Common");
  const tPricing = useTranslations("Pricing");
  const locale = useLocale();
  const proCredits = getPlanCreditConfig("pro").amount;

  return (
    <ResponsiveDialog
      action={
        <Button
          disabled={isPending || !isActiveLocale(locale)}
          onClick={onCheckout}
          onFocus={onWarm}
          onPointerEnter={onWarm}
          type="button"
        >
          <Spinner icon={Diamond02Icon} isLoading={isPending} />
          {tPricing("pro-cta")}
        </Button>
      }
      description={tPricing("pro-description")}
      open={open}
      setOpen={setOpen}
      title={tCommon("pro")}
    >
      <div className="grid gap-5">
        <div className="grid gap-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            {Arr.map(PricingCurrencySchema.literals, (currency) => (
              <CurrencyBranch currency={currency} key={currency}>
                <span className="text-3xl font-semibold tracking-tight tabular-nums">
                  {getProPricingDisplay(currency).pro.text}
                </span>
              </CurrencyBranch>
            ))}
            <span className="text-muted-foreground text-sm">
              {tCommon("plan-month")}
            </span>
          </div>
          <PricingYearly />
        </div>
        <ul className="grid gap-2.5">
          {Arr.map(proPlanFeatures, (key) => (
            <UpgradeBenefit
              icon={planFeatureIcons[key]}
              key={key}
              text={tPricing(key, { credits: proCredits })}
            />
          ))}
        </ul>
        <BillingSettingsRow
          hint={tAuth("plan-free-footer")}
          onNavigate={() => setOpen(false)}
          plan="free"
        />
      </div>
    </ResponsiveDialog>
  );
}

/** Inline top-up or school-pool dialog for Pro learners who run out of credits in chat. */
function ProCreditsDialog({
  isPending,
  onTopup,
  open,
  setOpen,
  usesSchoolPool,
}: {
  isPending: boolean;
  onTopup: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  usesSchoolPool: boolean;
}) {
  const t = useTranslations("Ai");
  const tAuth = useTranslations("Auth");
  const locale = useLocale();

  return (
    <ResponsiveDialog
      action={
        usesSchoolPool ? (
          <Link
            activeOptions={EXACT_ACTIVE_OPTIONS}
            className={buttonVariants({ variant: "outline" })}
            to="/$locale/user/settings/subscriptions"
          >
            {t("review-credits")}
          </Link>
        ) : (
          <Button
            disabled={isPending || !isActiveLocale(locale)}
            onClick={onTopup}
            type="button"
          >
            <Spinner icon={Coins01Icon} isLoading={isPending} />
            {tAuth("buy-credits")}
          </Button>
        )
      }
      description={tAuth(
        usesSchoolPool ? "school-credits-footer" : "credits-description"
      )}
      open={open}
      setOpen={setOpen}
      title={tAuth(usesSchoolPool ? "school-credits" : "credits")}
    >
      <div className="grid gap-4">
        {usesSchoolPool ? (
          <p className="text-muted-foreground text-sm">
            {tAuth("credits-description")}
          </p>
        ) : (
          <>
            <p className="text-sm font-medium tabular-nums">
              {Arr.map(PricingCurrencySchema.literals, (currency) => (
                <CurrencyText currency={currency} key={currency}>
                  {tAuth("credits-pro-footer", {
                    credits: TOP_UP_PACK_CREDITS,
                    price: topUpPriceText(currency),
                  })}
                </CurrencyText>
              ))}
            </p>
            <BillingSettingsRow
              hint={tAuth("plan-pro-footer")}
              onNavigate={() => setOpen(false)}
              plan="pro"
            />
          </>
        )}
      </div>
    </ResponsiveDialog>
  );
}

/**
 * Inline upgrade or top-up dialog opened from Nina's out-of-credits alert, so a
 * learner stays inside their active study conversation instead of being kicked
 * out to billing settings.
 */
export function ChatCreditsAction() {
  const tAuth = useTranslations("Auth");
  const tPricing = useTranslations("Pricing");
  const locale = useLocale();
  const plan = useViewer((state) => state.viewer?.plan);
  const billing = useBillingNavigation();
  const [open, setOpen] = useState(false);
  const [openedAsPro, setOpenedAsPro] = useState(false);
  const viewed = useRef(false);

  const overview = useQuery(billingRefs.queries.overview, open ? {} : "skip");
  if (QueryResult.isFailure(overview)) {
    throw overview.error;
  }
  const overviewValue = QueryResult.isSuccess(overview) ? overview.value : null;
  const isPro = plan === "pro";
  const holdsPass = overviewValue !== null && overviewValue.pass !== null;
  const usesSchoolPool =
    overviewValue !== null && overviewValue.credits.pool !== null;
  const isDialogOpen =
    open && billing.choice === null && (openedAsPro || !isPro);

  useEffect(() => {
    if (viewed.current || plan === undefined) {
      return;
    }
    viewed.current = true;
    captureFunnelEvent({
      name: "nina paywall viewed",
      properties: {
        plan: plan === "pro" ? "pro" : "free",
        surface: "nina-chat",
      },
    });
  }, [plan]);

  const warmFreeCheckout = () => {
    if (!isPro) {
      billing.warmCheckout({ passesOnly: holdsPass });
    }
  };

  const handleOpen = () => {
    captureFunnelEvent({
      name: "nina paywall clicked",
      properties: {
        action: isPro ? "buy-credits" : "upgrade-pro",
        plan: isPro ? "pro" : "free",
        surface: "nina-chat",
      },
    });
    warmFreeCheckout();
    setOpenedAsPro(isPro);
    setOpen(true);
  };

  const handleCheckout = () => {
    if (!isActiveLocale(locale)) {
      return;
    }
    billing.openCheckout({
      locale,
      passesOnly: holdsPass,
      source: "nina-chat-checkout",
      surface: "nina-chat",
    });
  };

  const handleTopup = () => {
    if (!isActiveLocale(locale)) {
      return;
    }
    billing.openTopupCheckout({
      locale,
      source: "nina-chat-topup",
      surface: "nina-chat",
    });
  };

  return (
    <>
      <Button
        onClick={handleOpen}
        onFocus={warmFreeCheckout}
        onPointerEnter={warmFreeCheckout}
        size="sm"
        type="button"
        variant="default"
      >
        <HugeIcons icon={isPro ? Coins01Icon : Diamond02Icon} />
        {isPro ? tAuth("buy-credits") : tPricing("pro-cta")}
      </Button>
      {isPro ? (
        <ProCreditsDialog
          isPending={billing.isPending}
          onTopup={handleTopup}
          open={isDialogOpen}
          setOpen={setOpen}
          usesSchoolPool={usesSchoolPool}
        />
      ) : (
        <FreeCreditsDialog
          isPending={billing.isPending}
          onCheckout={handleCheckout}
          onWarm={warmFreeCheckout}
          open={isDialogOpen}
          setOpen={setOpen}
        />
      )}
      <ProOfferDialog
        choose={billing.chooseOffer}
        dismiss={billing.dismissChoice}
        isPending={billing.isPending}
        offers={billing.choice?.offers ?? null}
      />
    </>
  );
}
