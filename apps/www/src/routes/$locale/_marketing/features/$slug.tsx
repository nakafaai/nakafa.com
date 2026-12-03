import { createFileRoute, notFound } from "@tanstack/react-router";
import { Array as Arr, Match, Option } from "effect";
import { createTranslator } from "use-intl/core";
import { CurriculumFeaturePage } from "@/components/marketing/features/curriculum";
import { LabsFeaturePage } from "@/components/marketing/features/labs";
import { ParentsFeaturePage } from "@/components/marketing/features/parents";
import { PracticeFeaturePage } from "@/components/marketing/features/practice";
import { TryoutFeaturePage } from "@/components/marketing/features/tryout";
import { AiTutorFeaturePage } from "@/components/marketing/features/tutor";
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import type { MarketingFaqItem } from "@/lib/marketing/faq";
import {
  BESPOKE_FAQ_KEYS,
  BESPOKE_PROOF_KEYS_3,
  BESPOKE_PROOF_KEYS_4,
  BESPOKE_STEP_KEYS,
  decodeConsumerFeatureSlug,
  readConsumerFactsForLocale,
} from "@/lib/marketing/features";
import { createFeaturePageHead } from "@/lib/marketing/head";
import { readHomeCurriculaFn } from "@/lib/marketing/home.functions";
import { readStaticData } from "@/lib/static/data";

/** Dynamic route serving all six bespoke consumer feature pages across four locales. */
export const Route = createFileRoute("/$locale/_marketing/features/$slug")({
  beforeLoad: async ({ params, preload }) => {
    if (!preload) {
      const { openFeatureSections } = await import(
        "@/components/marketing/features/open"
      );
      await openFeatureSections(params.slug);
    }
  },
  loader: async ({ params }) => {
    const slugOption = decodeConsumerFeatureSlug(params.slug);
    if (Option.isNone(slugOption)) {
      throw notFound();
    }
    const slug = slugOption.value;
    const [messages, curricula] = await Promise.all([
      readStaticData(readRouteMessages, {
        locale: params.locale,
        namespaces: ["Common", "Features"],
      }),
      slug === "curriculum"
        ? readStaticData(readHomeCurriculaFn, { locale: params.locale })
        : Promise.resolve([]),
    ]);
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    const home = tCommon("home");
    const facts = readConsumerFactsForLocale(params.locale);

    if (slug === "3d-labs") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "Features.3d-labs",
      });
      return {
        breadcrumb: { home, page: t("eyebrow") },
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
        slug,
        steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
          body: t(`steps.${key}.body`),
          key,
          title: t(`steps.${key}.title`),
        })),
        title: t("metadata-title"),
      };
    }

    if (slug === "ai-tutor") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "Features.ai-tutor",
      });
      const values = {
        cost: facts.ninaResponseCredits,
        freeCredits: facts.freeDailyCredits,
        proCredits: facts.proMonthlyCredits,
        proPrice: facts.monthlyFormatted,
      };
      return {
        breadcrumb: { home, page: t("eyebrow") },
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
        slug,
        steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
          body: t(`steps.${key}.body`),
          key,
          title: t(`steps.${key}.title`),
        })),
        title: t("metadata-title"),
      };
    }

    if (slug === "curriculum") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "Features.curriculum",
      });
      return {
        breadcrumb: { home, page: t("eyebrow") },
        copy: {
          eyebrow: t("eyebrow"),
          faqTitle: t("faq-title"),
          heroLead: t("hero-lead"),
          heroTitle: t("hero-title"),
          primaryCta: t("primary-cta"),
          proofTitle: t("proof-title"),
          secondaryCta: t("secondary-cta"),
          stepsTitle: t("steps-title"),
        },
        curricula,
        description: t("metadata-description"),
        faqs: Arr.map(
          BESPOKE_FAQ_KEYS,
          (key): MarketingFaqItem => ({
            answer: t(`faq.${key}.answer`),
            question: t(`faq.${key}.question`),
          })
        ),
        messages,
        proofs: Arr.map(BESPOKE_PROOF_KEYS_4, (key) => ({
          key,
          label: t(`proof.${key}.label`),
          note: t(`proof.${key}.note`),
          value: t(`proof.${key}.value`, { locales: facts.localeCount }),
        })),
        slug,
        steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
          body: t(`steps.${key}.body`),
          key,
          title: t(`steps.${key}.title`),
        })),
        title: t("metadata-title"),
      };
    }

    if (slug === "for-parents") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "Features.for-parents",
      });
      const values = {
        locales: facts.localeCount,
        proCredits: facts.proMonthlyCredits,
        proPrice: facts.monthlyFormatted,
        yearlyPrice: facts.yearlyFormatted,
      };
      return {
        breadcrumb: { home, page: t("eyebrow") },
        copy: {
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
        proofs: Arr.map(BESPOKE_PROOF_KEYS_4, (key) => ({
          key,
          label: t(`proof.${key}.label`),
          note: t(`proof.${key}.note`, values),
          value: t(`proof.${key}.value`, values),
        })),
        slug,
        steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
          body: t(`steps.${key}.body`),
          key,
          title: t(`steps.${key}.title`),
        })),
        title: t("metadata-title"),
      };
    }

    if (slug === "practice") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "Features.practice",
      });
      const values = {
        proCredits: facts.proMonthlyCredits,
        proPrice: facts.monthlyFormatted,
      };
      return {
        breadcrumb: { home, page: t("eyebrow") },
        copy: {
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
          note: t(`proof.${key}.note`, values),
          value: t(`proof.${key}.value`, values),
        })),
        slug,
        steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
          body: t(`steps.${key}.body`),
          key,
          title: t(`steps.${key}.title`),
        })),
        title: t("metadata-title"),
      };
    }

    const t = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Features.tryout",
    });
    return {
      breadcrumb: { home, page: t("eyebrow") },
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
      slug,
      steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
        body: t(`steps.${key}.body`),
        key,
        title: t(`steps.${key}.title`),
      })),
      title: t("metadata-title"),
    };
  },
  head: ({ loaderData, params }) =>
    loaderData === undefined
      ? {}
      : createFeaturePageHead(params.locale, loaderData.slug, loaderData),
  component: FeatureRoutePage,
});

/** Dispatches to the bespoke consumer feature page component for the matched slug. */
function FeatureRoutePage() {
  const { slug } = Route.useLoaderData();
  return Match.value(slug).pipe(
    Match.when("3d-labs", () => <LabsFeaturePage />),
    Match.when("ai-tutor", () => <AiTutorFeaturePage />),
    Match.when("curriculum", () => <CurriculumFeaturePage />),
    Match.when("for-parents", () => <ParentsFeaturePage />),
    Match.when("practice", () => <PracticeFeaturePage />),
    Match.when("tryout", () => <TryoutFeaturePage />),
    Match.exhaustive
  );
}
