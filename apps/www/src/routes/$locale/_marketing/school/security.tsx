import { buttonVariants } from "@repo/design-system/lib/button";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeFaqPageNode,
  makePlanNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { Array as Arr, Option } from "effect";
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
  BESPOKE_PROOF_KEYS_4,
  BESPOKE_STEP_KEYS,
  readSchoolFactsForLocale,
} from "@/lib/marketing/features";
import { schoolProductOffers } from "@/lib/marketing/school";
import { getAppSocialArtwork } from "@/lib/og/app";
import { Link } from "@/lib/routing/link";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

const marketingRoute = getRouteApi("/$locale/_marketing");

/** Bespoke Nakafa School Governance & Security capability page for IT admins and principals. */
export const Route = createFileRoute("/$locale/_marketing/school/security")({
  beforeLoad: async ({ preload }) => {
    if (!preload) {
      await Promise.all([
        openLaterCode(schoolSections.year),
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
      namespace: "SchoolPages.security",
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
      messages: { ...messages, ...inApp },
      proofs: Arr.map(BESPOKE_PROOF_KEYS_4, (key) => ({
        key,
        label: t(`proof.${key}.label`),
        note: t(`proof.${key}.note`),
        value: t(`proof.${key}.value`),
      })),
      steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
        body: t(`steps.${key}.body`, values),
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
    const canonicalPath = `/${params.locale}/school/security` as const;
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
              { name: loaderData.breadcrumb.page, path: "/school/security" },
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
  component: SchoolSecurityPage,
});

/** Renders the dedicated Nakafa School subdomains, roles, and academic governance page. */
function SchoolSecurityPage() {
  const { copy, faqs, messages, proofs, steps } = Route.useLoaderData();
  const { pageNavigation } = marketingRoute.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();
  const securityPolicyPath =
    pageNavigation === null
      ? "security-policy"
      : Option.match(
          Arr.findFirst(
            pageNavigation.legalItems,
            (item) => item.pageKey === "security-policy"
          ),
          {
            onNone: () => "security-policy",
            onSome: (item) => item.publicPath,
          }
        );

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
                params={{ _splat: securityPolicyPath }}
                preload={false}
                to="/$locale/$"
              >
                {copy.secondaryCta}
              </Link>
            </HeroActions>
          </HeroCopy>
        </MarketingHero>

        <MarketingSection id="controls" labelledBy="school-security-proof">
          <ProofContainer>
            <ProofHeader
              title={copy.proofTitle}
              titleId="school-security-proof"
            />
            <ProofGrid columns={4}>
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

        <MarketingSection id="showcase" labelledBy="school-security-showcase">
          <ProofContainer>
            <ProofHeader
              title={copy.showcaseTitle}
              titleId="school-security-showcase"
            >
              <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
                {copy.showcaseEyebrow}
              </p>
              <p className="text-muted-foreground text-lg text-pretty">
                {copy.showcaseLead}
              </p>
            </ProofHeader>
            <LaterSection code={schoolSections.year}>
              {(SchoolYear) => <SchoolYear />}
            </LaterSection>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection id="workflow" labelledBy="school-security-steps">
          <ProofContainer>
            <ProofHeader
              title={copy.stepsTitle}
              titleId="school-security-steps"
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

        <MarketingFaq title={copy.faqTitle} titleId="school-security-faq">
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
