import { buttonVariants } from "@repo/design-system/lib/button";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeFaqPageNode,
  makePlanNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { createTranslator } from "use-intl/core";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { schoolSections } from "@/components/marketing/school/later";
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
  readSchoolFactsForLocale,
} from "@/lib/marketing/features";
import { schoolProductOffers } from "@/lib/marketing/school";
import { getAppSocialArtwork } from "@/lib/og/app";
import { Link } from "@/lib/routing/link";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** Bespoke Nakafa School Insight capability page for real-time cohort analytics. */
export const Route = createFileRoute("/$locale/_marketing/school/insight")({
  beforeLoad: async ({ preload }) => {
    if (!preload) {
      await Promise.all([
        openLaterCode(schoolSections.insight),
        openLaterCode(schoolSections.closing),
      ]);
    }
  },
  loader: async ({ params }) => {
    const [messages, inApp] = await Promise.all([
      readStaticData(readRouteMessages, {
        locale: params.locale,
        namespaces: ["Common", "SchoolSite", "SchoolPages"],
      }),
      readStaticData(readRouteMessages, {
        locale: params.locale,
        namespaces: ["Classroom", "Editor", "Emoji", "Exams"],
      }),
    ]);
    const t = createTranslator({
      locale: params.locale,
      messages,
      namespace: "SchoolPages.insight",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    const tSchool = createTranslator({
      locale: params.locale,
      messages,
      namespace: "SchoolSite",
    });
    const facts = readSchoolFactsForLocale(params.locale);
    const values = {
      maxAccounts: facts.maxAccounts,
      trialDays: facts.trialDays,
    };
    return {
      breadcrumb: {
        home: tCommon("home"),
        page: t("eyebrow"),
        school: tCommon("school"),
      },
      copy: {
        closingPricingCta: tSchool("hero-pricing"),
        darkLead: t("dark-lead"),
        darkTitle: t("dark-title"),
        eyebrow: t("eyebrow"),
        faqTitle: t("faq-title"),
        heroLead: t("hero-lead"),
        heroTitle: t("hero-title"),
        primaryCta: t("primary-cta", values),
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
      messages: { ...messages, ...inApp },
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
    const canonicalPath = `/${params.locale}/school/insight` as const;
    const url = `${COMPANY_IDENTITY.url}${canonicalPath}`;
    const image = getAppSocialArtwork({
      key: "school",
      locale: params.locale,
      publicPath: "school",
    });
    return toRouterHead(
      createSeoHead({
        canonicalPath,
        description: loaderData.description,
        image,
        indexable: true,
        jsonLd: [
          ...makeBreadcrumbNodes(
            createBreadcrumbItems(params.locale, [
              { name: loaderData.breadcrumb.home, path: "" },
              { name: loaderData.breadcrumb.school, path: "/school" },
              { name: loaderData.breadcrumb.page, path: "/school/insight" },
            ])
          ),
          makeFaqPageNode({
            inLanguage: params.locale,
            items: loaderData.faqs,
            url,
          }),
          ...Arr.map(schoolProductOffers, (product) =>
            makePlanNode({
              description: loaderData.description,
              image: new URL(image, COMPANY_IDENTITY.url).href,
              name: product.name,
              offers: product.offers,
              url: `${COMPANY_IDENTITY.url}/${params.locale}/school/pricing`,
            })
          ),
        ],
        kind: "marketing",
        locale: params.locale,
        parts: [loaderData.title],
        type: "website",
      })
    );
  },
  component: SchoolInsightPage,
});

/** Renders the dedicated Nakafa School academic insight capability page. */
function SchoolInsightPage() {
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
                to="/$locale/school/new"
              >
                {copy.primaryCta}
              </Link>
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/$locale/school/pricing"
              >
                {copy.secondaryCta}
              </Link>
            </HeroActions>
          </HeroCopy>
        </MarketingHero>

        <MarketingSection id="showcase" labelledBy="school-insight-showcase">
          <ProofContainer>
            <ProofHeader
              title={copy.showcaseTitle}
              titleId="school-insight-showcase"
            >
              <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
                {copy.showcaseEyebrow}
              </p>
              <p className="text-muted-foreground text-lg text-pretty">
                {copy.showcaseLead}
              </p>
            </ProofHeader>
            <LaterSection code={schoolSections.insight}>
              {(SchoolInsight) => <SchoolInsight />}
            </LaterSection>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection
          id="leadership"
          labelledBy="school-insight-dark"
          tone="dark"
        >
          <div className="mx-auto grid w-full max-w-4xl gap-5 text-center">
            <h2
              className="text-3xl tracking-tight text-balance sm:text-5xl"
              id="school-insight-dark"
            >
              {copy.darkTitle}
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-pretty opacity-80 sm:text-xl">
              {copy.darkLead}
            </p>
          </div>
        </MarketingSection>

        <MarketingSection id="signals" labelledBy="school-insight-proof">
          <ProofContainer>
            <ProofHeader
              title={copy.proofTitle}
              titleId="school-insight-proof"
            />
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

        <MarketingSection id="workflow" labelledBy="school-insight-steps">
          <ProofContainer>
            <ProofHeader
              title={copy.stepsTitle}
              titleId="school-insight-steps"
            />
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

        <MarketingFaq title={copy.faqTitle} titleId="school-insight-faq">
          <FaqAccordion faqs={faqs} openFirst />
        </MarketingFaq>

        <LaterSection code={schoolSections.closing}>
          {(SchoolClosing) => (
            <SchoolClosing>
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/$locale/school/pricing"
              >
                {copy.closingPricingCta}
              </Link>
            </SchoolClosing>
          )}
        </LaterSection>
      </div>
    </MessagesProvider>
  );
}
