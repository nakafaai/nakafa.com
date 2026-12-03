import { NINA_RESPONSE_CREDITS } from "@repo/backend/confect/credits/constants";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeFaqPageNode,
  makePlanNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute } from "@tanstack/react-router";
import { Array as Arr, Effect, Schema } from "effect";
import { useTranslations } from "use-intl";
import { createTranslator } from "use-intl/core";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { pricingSections } from "@/components/marketing/about/later";
import { PricingButton } from "@/components/marketing/about/pricing/button";
import { PricingComparison } from "@/components/marketing/about/pricing/comparison";
import { DeferredPricingToys } from "@/components/marketing/about/pricing/deferred";
import { PricingCards } from "@/components/marketing/about/pricing/plans";
import {
  PricingPrice,
  StaticPrice,
} from "@/components/marketing/about/pricing/price";
import { PRICING_CLASS_HERD } from "@/components/marketing/about/toys/herd";
import { PageField } from "@/components/marketing/shared/field";
import { LaterSection } from "@/components/marketing/shared/later";
import { CheckoutIntent } from "@/lib/billing/intent";
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import type { MarketingFaqItem } from "@/lib/marketing/faq";
import { pricingFaqNumbers } from "@/lib/marketing/faq";
import { getAppSocialArtwork } from "@/lib/og/app";
import { proPricing } from "@/lib/pricing/monthly";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** Optional allowlisted checkout intent carried back from sign-in or onboarding. */
const PricingSearch = Schema.Struct({
  checkout: Schema.optionalKey(
    CheckoutIntent.pipe(Schema.catchDecoding(() => Effect.succeedNone))
  ),
});

/**
 * The pricing page. The loader names the page's title and description, carries
 * the price text of all three currencies, and reads the questions and the
 * breadcrumb labels, so the first HTML and the head hold the same structured data.
 */
export const Route = createFileRoute("/$locale/_marketing/pricing")({
  validateSearch: Schema.toStandardSchemaV1(PricingSearch),
  // A warm of a link to this page is a preload: it takes the page's code and data, never the sections a reader
  // reaches by scrolling, which a navigation opens here before the page commits.
  beforeLoad: async ({ preload }) => {
    if (!preload) {
      const { openPricingSections } = await import(
        "@/components/marketing/about/later"
      );
      await openPricingSections();
    }
  },
  loader: async ({ params }) => {
    const messages = await readStaticData(readRouteMessages, {
      locale: params.locale,
      namespaces: ["Common", "PricingPage"],
    });
    const t = createTranslator({
      locale: params.locale,
      messages,
      namespace: "PricingPage",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    return {
      breadcrumb: {
        home: tCommon("home"),
        pricing: tCommon("pricing"),
      },
      description: t("metadata-description"),
      faqs: Arr.map(
        pricingFaqNumbers,
        (number): MarketingFaqItem => ({
          answer: t(`faq.${number}.answer`, { cost: NINA_RESPONSE_CREDITS }),
          question: t(`faq.${number}.question`),
        })
      ),
      title: t("metadata-title"),
    };
  },
  head: ({ loaderData, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    const url = `${COMPANY_IDENTITY.url}/${params.locale}/pricing`;
    const image = getAppSocialArtwork({
      key: "pricing",
      locale: params.locale,
      publicPath: "pricing",
    });
    return {
      ...toRouterHead(
        createSeoHead({
          absoluteTitle: loaderData.title,
          canonicalPath: `/${params.locale}/pricing`,
          description: loaderData.description,
          image,
          indexable: true,
          jsonLd: [
            ...makeBreadcrumbNodes(
              createBreadcrumbItems(params.locale, [
                { name: loaderData.breadcrumb.home, path: "" },
                { name: loaderData.breadcrumb.pricing, path: "/pricing" },
              ])
            ),
            makeFaqPageNode({
              inLanguage: params.locale,
              items: loaderData.faqs,
              url,
            }),
            makePlanNode({
              description: loaderData.description,
              image: new URL(image, COMPANY_IDENTITY.url).href,
              name: `${COMPANY_IDENTITY.brandName} Pro`,
              offers: Arr.map(proPricing, ({ currency, price }) => ({
                amount: price.amount,
                currency,
              })),
              url,
            }),
          ],
          kind: "marketing",
          locale: params.locale,
          parts: [],
          type: "website",
        })
      ),
    };
  },
  component: PricingPage,
});

/** The headline above the two plans. */
function PricingPagePlans() {
  const t = useTranslations("Landing");
  const tCommon = useTranslations("Common");
  return (
    <section
      aria-labelledby="pricing-heading"
      className="scroll-mt-28 px-6 pt-32 pb-20 lg:px-10 lg:pt-40 lg:pb-32"
      id="plans"
    >
      <div className="mx-auto w-full max-w-7xl">
        <h1
          className="text-center text-3xl tracking-tight text-balance sm:text-4xl"
          id="pricing-heading"
        >
          {t("prices-title")}
        </h1>
        <PricingCards
          freePrice={<PricingPrice Price={StaticPrice} plan="free" />}
          headingLevel="h2"
          proAction={<PricingButton variant="default" />}
          proPrice={
            <PricingPrice
              Price={StaticPrice}
              period={tCommon("plan-month")}
              plan="pro"
            />
          }
        />
      </div>
    </section>
  );
}

/** The pricing page: its plans, comparison, schools and questions. */
function PricingPage() {
  const { faqs } = Route.useLoaderData();

  return (
    <>
      <PageField />
      <div className="relative grid">
        <PricingPagePlans />
        <DeferredPricingToys />
        <PricingComparison />
        <LaterSection code={pricingSections.schools}>
          {(Schools) => <Schools herd={PRICING_CLASS_HERD} />}
        </LaterSection>
        <LaterSection code={pricingSections.faq}>
          {(Faq) => (
            <Faq>
              <FaqAccordion faqs={faqs} openFirst />
            </Faq>
          )}
        </LaterSection>
        <LaterSection code={pricingSections.closing}>
          {(Closing) => <Closing />}
        </LaterSection>
      </div>
    </>
  );
}
