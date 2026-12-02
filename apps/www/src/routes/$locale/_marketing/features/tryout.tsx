import { buttonVariants } from "@repo/design-system/lib/button";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import { makeBreadcrumbNodes, makeFaqPageNode } from "@repo/seo/jsonld/node";
import { createFileRoute } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { createTranslator } from "use-intl/core";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { homeSections } from "@/components/marketing/about/later";
import { openLaterCode } from "@/components/marketing/shared/code";
import { MarketingFaq } from "@/components/marketing/shared/faq";
import { PageField } from "@/components/marketing/shared/field";
import {
  HeroActions,
  HeroCopy,
  HeroEyebrow,
  HeroLead,
  HeroMedia,
  HeroTitle,
  MarketingHero,
} from "@/components/marketing/shared/hero";
import { LaterSection } from "@/components/marketing/shared/later";
import {
  ProofCard,
  ProofContainer,
  ProofGrid,
  ProofHeader,
  ProofLabel,
  ProofNote,
  ProofValue,
} from "@/components/marketing/shared/proof";
import { MarketingSection } from "@/components/marketing/shared/section";
import {
  StepBody,
  StepItem,
  StepList,
  StepNumber,
  StepTitle,
} from "@/components/marketing/shared/steps";
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import { MessagesProvider } from "@/lib/i18n/provider";
import type { MarketingFaqItem } from "@/lib/marketing/faq";
import {
  BESPOKE_FAQ_KEYS,
  BESPOKE_PROOF_KEYS_3,
  BESPOKE_STEP_KEYS,
} from "@/lib/marketing/features";
import { getAppSocialArtwork } from "@/lib/og/app";
import { Link, TargetLink } from "@/lib/routing/link";
import { TRYOUT_TARGET } from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** Dedicated try-out and UTBK SNBT exam simulator feature page. */
export const Route = createFileRoute("/$locale/_marketing/features/tryout")({
  beforeLoad: async ({ preload }) => {
    if (!preload) {
      await Promise.all([
        openLaterCode(homeSections.tryout),
        openLaterCode(homeSections.closing),
      ]);
    }
  },
  loader: async ({ params }) => {
    const messages = await readStaticData(readRouteMessages, {
      locale: params.locale,
      namespaces: ["Common", "Features"],
    });
    const t = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Features.tryout",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    return {
      breadcrumb: { home: tCommon("home"), page: t("eyebrow") },
      copy: {
        darkLead: t("dark-lead"),
        darkTitle: t("dark-title"),
        eyebrow: t("eyebrow"),
        faqTitle: t("faq-title"),
        heroLead: t("hero-lead"),
        heroTitle: t("hero-title"),
        primaryCta: t("primary-cta"),
        proofTitle: t("proof-title"),
        secondaryCta: t("secondary-cta"),
        stepsTitle: t("steps-title"),
      },
      description: t("metadata-description"),
      faqs: Arr.map(
        BESPOKE_FAQ_KEYS,
        (key): MarketingFaqItem => ({
          answer: t(`faq.${key}.answer`),
          question: t(`faq.${key}.question`),
        })
      ),
      messages,
      proofs: Arr.map(BESPOKE_PROOF_KEYS_3, (key) => ({
        key,
        label: t(`proof.${key}.label`),
        note: t(`proof.${key}.note`),
        value: t(`proof.${key}.value`),
      })),
      steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
        body: t(`steps.${key}.body`),
        key,
        title: t(`steps.${key}.title`),
      })),
      title: t("metadata-title"),
    };
  },
  head: ({ loaderData, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    const canonicalPath = `/${params.locale}/features/tryout` as const;
    const url = `${COMPANY_IDENTITY.url}${canonicalPath}`;
    return toRouterHead(
      createSeoHead({
        canonicalPath,
        description: loaderData.description,
        image: getAppSocialArtwork({
          key: "landing",
          locale: params.locale,
          publicPath: "",
        }),
        indexable: true,
        jsonLd: [
          ...makeBreadcrumbNodes(
            createBreadcrumbItems(params.locale, [
              { name: loaderData.breadcrumb.home, path: "" },
              { name: loaderData.breadcrumb.page, path: "/features/tryout" },
            ])
          ),
          makeFaqPageNode({
            inLanguage: params.locale,
            items: loaderData.faqs,
            url,
          }),
        ],
        kind: "marketing",
        locale: params.locale,
        parts: [loaderData.title],
        type: "website",
      })
    );
  },
  component: TryoutFeaturePage,
});

/** Renders the bespoke online try-out simulator page with live interactive question player. */
function TryoutFeaturePage() {
  const { copy, faqs, messages, proofs, steps } = Route.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();

  return (
    <MessagesProvider
      locale={locale}
      messages={{ ...parentMessages, ...messages }}
      {...(timeZone === undefined ? {} : { timeZone })}
    >
      <PageField />
      <div className="relative grid grid-cols-1">
        <MarketingHero layout="split">
          <HeroCopy align="start">
            <HeroEyebrow>{copy.eyebrow}</HeroEyebrow>
            <HeroTitle>{copy.heroTitle}</HeroTitle>
            <HeroLead>{copy.heroLead}</HeroLead>
            <HeroActions>
              <TargetLink
                activeOptions={EXACT_ACTIVE_OPTIONS}
                className={buttonVariants({ size: "lg" })}
                target={TRYOUT_TARGET}
              >
                {copy.primaryCta}
              </TargetLink>
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/$locale/auth"
              >
                {copy.secondaryCta}
              </Link>
            </HeroActions>
          </HeroCopy>
          <HeroMedia>
            <ProofGrid columns={3}>
              {Arr.map(proofs, (item) => (
                <ProofCard key={item.key}>
                  <ProofValue>{item.value}</ProofValue>
                  <ProofLabel>{item.label}</ProofLabel>
                  <ProofNote>{item.note}</ProofNote>
                </ProofCard>
              ))}
            </ProofGrid>
          </HeroMedia>
        </MarketingHero>

        <LaterSection code={homeSections.tryout}>
          {(Tryout) => <Tryout />}
        </LaterSection>

        <MarketingSection
          id="pacing"
          labelledBy="tryout-dark-title"
          tone="dark"
        >
          <div className="mx-auto grid w-full max-w-4xl gap-5 text-center">
            <h2
              className="text-3xl tracking-tight text-balance sm:text-5xl"
              id="tryout-dark-title"
            >
              {copy.darkTitle}
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-pretty opacity-80 sm:text-xl">
              {copy.darkLead}
            </p>
          </div>
        </MarketingSection>

        <MarketingSection id="workflow" labelledBy="tryout-steps-title">
          <ProofContainer>
            <ProofHeader title={copy.stepsTitle} titleId="tryout-steps-title" />
            <StepList>
              {Arr.map(steps, (step) => (
                <StepItem key={step.key}>
                  <StepNumber value={`0${step.key}`} />
                  <StepTitle>{step.title}</StepTitle>
                  <StepBody>{step.body}</StepBody>
                </StepItem>
              ))}
            </StepList>
          </ProofContainer>
        </MarketingSection>

        <MarketingFaq title={copy.faqTitle} titleId="tryout-faq-title">
          <FaqAccordion faqs={faqs} openFirst />
        </MarketingFaq>

        <LaterSection code={homeSections.closing}>
          {(Closing) => <Closing />}
        </LaterSection>
      </div>
    </MessagesProvider>
  );
}
