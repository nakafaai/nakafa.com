import { buttonVariants } from "@repo/design-system/lib/button";
import { getRouteApi } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { SchoolTrialActions } from "@/components/marketing/school/actions";
import { schoolSections } from "@/components/marketing/school/later";
import { MarketingFaq } from "@/components/marketing/shared/faq";
import { PageField } from "@/components/marketing/shared/field";
import {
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

const schoolCapabilityRoute = getRouteApi("/$locale/_marketing/school/$slug");

/** Renders the dedicated Nakafa School Classroom capability page. */
export function SchoolClassroomPage() {
  const data = schoolCapabilityRoute.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();
  if (data.slug !== "classroom") {
    return null;
  }
  const { copy, faqs, messages, proofs, steps } = data;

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
            <SchoolTrialActions page="classroom" />
          </HeroCopy>
        </MarketingHero>

        <MarketingSection id="showcase" labelledBy="school-classroom-showcase">
          <ProofContainer>
            <ProofHeader
              title={copy.showcaseTitle}
              titleId="school-classroom-showcase"
            >
              <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
                {copy.showcaseEyebrow}
              </p>
              <p className="text-muted-foreground text-lg text-pretty">
                {copy.showcaseLead}
              </p>
            </ProofHeader>
            <LaterSection code={schoolSections.forum}>
              {(SchoolForum) => <SchoolForum />}
            </LaterSection>
            <LaterSection code={schoolSections.tasks}>
              {(SchoolTasks) => <SchoolTasks />}
            </LaterSection>
            <LaterSection code={schoolSections.library}>
              {(SchoolLibrary) => <SchoolLibrary />}
            </LaterSection>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection id="quotas" labelledBy="school-classroom-proof">
          <ProofContainer>
            <ProofHeader
              title={copy.proofTitle}
              titleId="school-classroom-proof"
            />
            <ProofGrid columns={3}>
              <ProofItems items={proofs} />
            </ProofGrid>
          </ProofContainer>
        </MarketingSection>

        <MarketingSection id="workflow" labelledBy="school-classroom-steps">
          <ProofContainer>
            <ProofHeader
              title={copy.stepsTitle}
              titleId="school-classroom-steps"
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

        <MarketingFaq title={copy.faqTitle} titleId="school-classroom-faq">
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
