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
import { Link, TargetLink } from "@/lib/routing/link";
import { TRYOUT_TARGET } from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";

const featureRoute = getRouteApi("/$locale/_marketing/features/$slug");

/** Renders the bespoke online try-out simulator page with live interactive question player. */
export function TryoutFeaturePage() {
  const data = featureRoute.useLoaderData();
  const locale = useLocale();
  const parentMessages = useMessages();
  const timeZone = useTimeZone();
  if (data.slug !== "tryout") {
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
              <ProofItems items={proofs} />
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
