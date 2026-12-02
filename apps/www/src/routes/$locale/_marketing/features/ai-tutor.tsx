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
  readConsumerFactsForLocale,
} from "@/lib/marketing/features";
import { getAppSocialArtwork } from "@/lib/og/app";
import { Link } from "@/lib/routing/link";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** Dedicated Nina AI tutor feature page with live guided turn preview and transparent credits. */
export const Route = createFileRoute("/$locale/_marketing/features/ai-tutor")({
  beforeLoad: async ({ preload }) => {
    if (!preload) {
      await Promise.all([
        openLaterCode(homeSections.nina),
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
      namespace: "Features.ai-tutor",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    const facts = readConsumerFactsForLocale(params.locale);
    const values = {
      cost: facts.ninaResponseCredits,
      freeCredits: facts.freeDailyCredits,
      proCredits: facts.proMonthlyCredits,
      proPrice: facts.monthlyFormatted,
    };
    return {
      breadcrumb: { home: tCommon("home"), page: t("eyebrow") },
      copy: {
        eyebrow: t("eyebrow"),
        faqTitle: t("faq-title"),
        heroLead: t("hero-lead"),
        heroTitle: t("hero-title"),
        primaryCta: t("primary-cta"),
        proofTitle: t("proof-title"),
        secondaryCta: t("secondary-cta"),
        showcaseEyebrow: t("showcase-eyebrow"),
        showcaseLead: t("showcase-lead"),
        showcaseTitle: t("showcase-title"),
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
        note: t(`proof.${key}.note`, values),
        value: t(`proof.${key}.value`, values),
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
    const canonicalPath = `/${params.locale}/features/ai-tutor` as const;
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
              { name: loaderData.breadcrumb.page, path: "/features/ai-tutor" },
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
  component: AiTutorFeaturePage,
});

/** Renders the bespoke Nina AI tutor page with transparent credit economics. */
function AiTutorFeaturePage() {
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
        <MarketingHero layout="center">
          <HeroCopy align="center">
            <HeroEyebrow>{copy.eyebrow}</HeroEyebrow>
            <HeroTitle>{copy.heroTitle}</HeroTitle>
            <HeroLead>{copy.heroLead}</HeroLead>
            <HeroActions>
              <Link
                className={buttonVariants({ size: "lg" })}
                to="/$locale/chat"
              >
                {copy.primaryCta}
              </Link>
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/$locale/pricing"
              >
                {copy.secondaryCta}
              </Link>
            </HeroActions>
          </HeroCopy>
        </MarketingHero>

        <LaterSection code={homeSections.nina}>
          {(NinaSection) => <NinaSection />}
        </LaterSection>

        <MarketingSection id="credits" labelledBy="tutor-proof-title">
          <ProofContainer>
            <ProofHeader title={copy.proofTitle} titleId="tutor-proof-title" />
            <ProofGrid columns={3}>
              {Arr.map(proofs, (item) => (
                <ProofCard key={item.key}>
                  <ProofValue>{item.value}</ProofValue>
                  <ProofLabel>{item.label}</ProofLabel>
                  <ProofNote>{item.note}</ProofNote>
                </ProofCard>
              ))}
            </ProofGrid>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection id="workflow" labelledBy="tutor-steps-title">
          <ProofContainer>
            <ProofHeader title={copy.stepsTitle} titleId="tutor-steps-title" />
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

        <MarketingFaq title={copy.faqTitle} titleId="tutor-faq-title">
          <FaqAccordion faqs={faqs} openFirst />
        </MarketingFaq>

        <LaterSection code={homeSections.closing}>
          {(Closing) => <Closing />}
        </LaterSection>
      </div>
    </MessagesProvider>
  );
}
