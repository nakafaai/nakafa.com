import { buttonVariants } from "@repo/design-system/lib/button";
import { getRouteApi } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { Curricula } from "@/components/marketing/about/curricula";
import { CurriculumList } from "@/components/marketing/about/curricula/list";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { homeSections } from "@/components/marketing/about/later";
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

const featureRoute = getRouteApi("/$locale/_marketing/features/$slug");

/** Renders the bespoke multi-curriculum library page with live signed curricula. */
export function CurriculumFeaturePage() {
  const data = featureRoute.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();
  if (data.slug !== "curriculum") {
    return null;
  }
  const { copy, curricula, faqs, messages, proofs, steps } = data;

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
                to="/$locale/curricula"
              >
                {copy.primaryCta}
              </Link>
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/$locale/auth"
              >
                {copy.secondaryCta}
              </Link>
            </HeroActions>
          </HeroCopy>
        </MarketingHero>

        <Curricula>
          <CurriculumList curricula={curricula} />
        </Curricula>

        <MarketingSection id="pillars" labelledBy="curriculum-proof-title">
          <ProofContainer>
            <ProofHeader
              title={copy.proofTitle}
              titleId="curriculum-proof-title"
            />
            <ProofGrid columns={4}>
              <ProofItems items={proofs} />
            </ProofGrid>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection id="workflow" labelledBy="curriculum-steps-title">
          <ProofContainer>
            <ProofHeader
              title={copy.stepsTitle}
              titleId="curriculum-steps-title"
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

        <MarketingFaq title={copy.faqTitle} titleId="curriculum-faq-title">
          <FaqAccordion faqs={faqs} openFirst />
        </MarketingFaq>

        <LaterSection code={homeSections.closing}>
          {(Closing) => <Closing />}
        </LaterSection>
      </div>
    </MessagesProvider>
  );
}
