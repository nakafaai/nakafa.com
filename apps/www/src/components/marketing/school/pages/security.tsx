import { buttonVariants } from "@repo/design-system/lib/button";
import { getRouteApi } from "@tanstack/react-router";
import { Array as Arr, Option } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { schoolSections } from "@/components/marketing/school/later";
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
  ProofContainer,
  ProofGrid,
  ProofHeader,
  ProofItems,
} from "@/components/marketing/shared/proof";
import { MarketingSection } from "@/components/marketing/shared/section";
import {
  StepBody,
  StepItem,
  StepList,
  StepNumber,
  StepTitle,
} from "@/components/marketing/shared/steps";
import { MessagesProvider } from "@/lib/i18n/provider";
import { Link } from "@/lib/routing/link";

const marketingRoute = getRouteApi("/$locale/_marketing");
const schoolCapabilityRoute = getRouteApi("/$locale/_marketing/school/$slug");

/** Renders the dedicated Nakafa School subdomains, roles, and academic governance page. */
export function SchoolSecurityPage() {
  const data = schoolCapabilityRoute.useLoaderData();
  const { pageNavigation } = marketingRoute.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();
  if (data.slug !== "security") {
    return null;
  }
  const { copy, faqs, messages, proofs, steps } = data;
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
              <ProofItems items={proofs} />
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
