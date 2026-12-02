import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import { getPlanCreditConfig } from "@repo/backend/confect/credits/constants";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@repo/design-system/components/ui/card";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { Nina } from "@repo/design-system/components/ui/nina";
import { buttonVariants } from "@repo/design-system/lib/button";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useLocale, useTranslations } from "use-intl";
import { PricingYearly } from "@/components/marketing/about/pricing/price";
import {
  freePlanFeatures,
  planFeatureIcons,
  proPlanFeatures,
} from "@/lib/marketing/plan";
import { Link } from "@/lib/routing/link";

interface PricingPlanCardsProps {
  /** The Free card's price, which the page draws still or animated. */
  freePrice: ReactNode;
  headingLevel: "h2" | "h3";
  /** The Pro card's action, which the page gives the emphasis it needs. */
  proAction: ReactNode;
  /** The Pro card's price and its period, which the page draws still or animated. */
  proPrice: ReactNode;
}

/** One line of a plan: its own icon and its text. */
function PricingFeature({
  feature,
  text,
}: {
  feature: keyof typeof planFeatureIcons;
  text: string;
}) {
  return (
    <li className="flex items-start gap-3 text-base leading-6">
      <HugeIcons className="mt-1" icon={planFeatureIcons[feature]} />
      <span className="text-pretty">{text}</span>
    </li>
  );
}

/**
 * The Free card's action: a visitor signs in in the same tab, and a learner
 * opens home. Both are rendered, and the signed-in hint of the root picks the
 * one that shows, as the header's call to action does.
 */
function FreePlanAction({
  surface,
}: {
  surface: "landing-pricing" | "pricing";
}) {
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const trackClick = () => {
    captureFunnelEvent({
      name: "marketing cta clicked",
      properties: { cta: "free-signup", locale, surface },
    });
  };

  return (
    <>
      <span className="contents" data-account="visitor">
        <Link
          className={buttonVariants({
            className: "w-full",
            variant: "outline",
          })}
          onClick={trackClick}
          to="/$locale/auth"
        >
          {tCommon("start-learning")}
        </Link>
      </span>
      <span className="contents" data-account="member">
        <Link
          className={buttonVariants({
            className: "w-full",
            variant: "outline",
          })}
          onClick={trackClick}
          to="/$locale/home"
        >
          {tCommon("start-learning")}
        </Link>
      </span>
    </>
  );
}

/**
 * The two plan cards. Pro stands out with the brand ring, and Nina peeks from
 * behind its top edge: the card is drawn over her, so its line cuts her body.
 * From `md` the cards share four rows (heading, price, list, action), so the
 * lists start on one line and the two actions sit on one line at the bottom,
 * whichever plan holds more lines. The page composes the prices, from the slots of each plan.
 */
export function PricingCards({
  freePrice,
  headingLevel,
  proAction,
  proPrice,
}: PricingPlanCardsProps) {
  const t = useTranslations("Pricing");
  const tCommon = useTranslations("Common");
  const PlanHeading = headingLevel;
  const credits = getPlanCreditConfig("pro").amount;

  return (
    <div className="mx-auto mt-20 grid w-full max-w-4xl gap-x-4 gap-y-18 md:grid-cols-2 md:grid-rows-[auto_auto_1fr_auto] md:gap-y-6">
      <Card
        className="md:row-span-4 md:grid md:grid-rows-subgrid"
        data-pricing-plan="free"
      >
        <CardHeader>
          <PlanHeading className="text-xl font-medium tracking-tight">
            {t("free-title")}
          </PlanHeading>
          <p className="text-muted-foreground">{t("free-description")}</p>
        </CardHeader>
        <CardContent className="grid content-start gap-1">
          {freePrice}
          <p className="text-muted-foreground text-sm">
            {t("free-worth-card")} {t("free-worth-trial")}
          </p>
        </CardContent>
        <CardContent>
          <ul className="grid gap-3">
            {Arr.map(freePlanFeatures, (key) => (
              <PricingFeature feature={key} key={key} text={t(key)} />
            ))}
          </ul>
        </CardContent>
        <CardFooter>
          <FreePlanAction
            surface={headingLevel === "h2" ? "pricing" : "landing-pricing"}
          />
        </CardFooter>
      </Card>

      <div className="relative grid md:row-span-4 md:grid-rows-subgrid">
        <span className="absolute right-6 bottom-[calc(100%-0.5rem)]">
          <Nina
            fidget={["greeting"]}
            label=""
            lean="peek"
            mood="winking"
            size={72}
          />
        </span>
        <Card
          className="ring-primary relative ring-2 md:row-span-4 md:grid md:grid-rows-subgrid"
          data-pricing-plan="pro"
        >
          <CardHeader>
            <PlanHeading className="text-xl font-medium tracking-tight">
              {tCommon("pro")}
            </PlanHeading>
            <p className="text-muted-foreground">{t("pro-description")}</p>
          </CardHeader>
          <CardContent className="grid content-start gap-1">
            {proPrice}
            <PricingYearly />
          </CardContent>
          <CardContent>
            <ul className="grid gap-3">
              {Arr.map(proPlanFeatures, (key) => (
                <PricingFeature
                  feature={key}
                  key={key}
                  text={t(key, { credits })}
                />
              ))}
            </ul>
          </CardContent>
          <CardFooter>{proAction}</CardFooter>
        </Card>
      </div>
    </div>
  );
}
