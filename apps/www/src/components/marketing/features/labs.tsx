import { buttonVariants } from "@repo/design-system/lib/button";
import { getRouteApi } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { homeSections } from "@/components/marketing/about/later";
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

/** Renders the bespoke 3D STEM labs showcase page. */
export function LabsFeaturePage() {
  const data = featureRoute.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();
  if (data.slug !== "3d-labs") {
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
              <ProofItems items={proofs} />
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
