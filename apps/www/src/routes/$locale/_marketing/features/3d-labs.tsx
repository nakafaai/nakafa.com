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
  readConsumerFactsForLocale,
} from "@/lib/marketing/features";
import { getAppSocialArtwork } from "@/lib/og/app";
import { Link } from "@/lib/routing/link";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** Dedicated interactive 3D STEM labs page with live lesson simulations. */
export const Route = createFileRoute("/$locale/_marketing/features/3d-labs")({
  beforeLoad: async ({ preload }) => {
    if (!preload) {
      await Promise.all([
        openLaterCode(homeSections.lesson),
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
      namespace: "Features.3d-labs",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    const facts = readConsumerFactsForLocale(params.locale);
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
        note: t(`proof.${key}.note`),
        value: t(`proof.${key}.value`, { locales: facts.localeCount }),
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
    const canonicalPath = `/${params.locale}/features/3d-labs` as const;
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
              { name: loaderData.breadcrumb.page, path: "/features/3d-labs" },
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
  component: LabsFeaturePage,
});

/** Renders the bespoke 3D STEM labs showcase page. */
function LabsFeaturePage() {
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
              <Link
                className={buttonVariants({ size: "lg" })}
                to="/$locale/curricula"
              >
                {copy.primaryCta}
              </Link>
              <a
                className={buttonVariants({ size: "lg", variant: "outline" })}
                href="#live-labs"
              >
                {copy.secondaryCta}
              </a>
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

        <MarketingSection id="live-labs" labelledBy="labs-showcase-title">
          <ProofContainer>
            <ProofHeader
              title={copy.showcaseTitle}
              titleId="labs-showcase-title"
            >
              <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
                {copy.showcaseEyebrow}
              </p>
              <p className="text-muted-foreground text-lg text-pretty">
                {copy.showcaseLead}
              </p>
            </ProofHeader>
            <LaterSection code={homeSections.lesson}>
              {(Lesson) => <Lesson />}
            </LaterSection>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection id="clarity" labelledBy="labs-dark-title" tone="dark">
          <div className="mx-auto grid w-full max-w-4xl gap-5 text-center">
            <h2
              className="text-3xl tracking-tight text-balance sm:text-5xl"
              id="labs-dark-title"
            >
              {copy.darkTitle}
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-pretty opacity-80 sm:text-xl">
              {copy.darkLead}
            </p>
          </div>
        </MarketingSection>

        <MarketingSection id="workflow" labelledBy="labs-steps-title">
          <ProofContainer>
            <ProofHeader title={copy.stepsTitle} titleId="labs-steps-title" />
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

        <MarketingFaq title={copy.faqTitle} titleId="labs-faq-title">
          <FaqAccordion faqs={faqs} openFirst />
        </MarketingFaq>

        <LaterSection code={homeSections.closing}>
          {(Closing) => <Closing />}
        </LaterSection>
      </div>
    </MessagesProvider>
  );
}
