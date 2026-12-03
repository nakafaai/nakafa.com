import { createFileRoute, notFound } from "@tanstack/react-router";
import { Array as Arr, Match, Option } from "effect";
import { createTranslator } from "use-intl/core";
import { SchoolClassroomPage } from "@/components/marketing/school/pages/classroom";
import { SchoolExamsPage } from "@/components/marketing/school/pages/exams";
import { SchoolInsightPage } from "@/components/marketing/school/pages/insight";
import { SchoolParentsPage } from "@/components/marketing/school/pages/parents";
import { SchoolReportsPage } from "@/components/marketing/school/pages/reports";
import { SchoolSecurityPage } from "@/components/marketing/school/pages/security";
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import type { MarketingFaqItem } from "@/lib/marketing/faq";
import {
  BESPOKE_FAQ_KEYS,
  BESPOKE_PROOF_KEYS_3,
  BESPOKE_PROOF_KEYS_4,
  BESPOKE_STEP_KEYS,
  decodeSchoolCapabilitySlug,
  readSchoolFactsForLocale,
} from "@/lib/marketing/features";
import { createSchoolCapabilityHead } from "@/lib/marketing/head";
import { readStaticData } from "@/lib/static/data";

/** Dynamic route serving all six bespoke Nakafa School capability pages across four locales. */
export const Route = createFileRoute("/$locale/_marketing/school/$slug")({
  beforeLoad: async ({ params, preload }) => {
    if (!preload) {
      const { openSchoolCapabilitySections } = await import(
        "@/components/marketing/school/pages/open"
      );
      await openSchoolCapabilitySections(params.slug);
    }
  },
  loader: async ({ params }) => {
    const slugOption = decodeSchoolCapabilitySlug(params.slug);
    if (Option.isNone(slugOption)) {
      throw notFound();
    }
    const slug = slugOption.value;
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
    const mergedMessages = { ...messages, ...inApp };
    const closingPricingCta = tSchool("hero-pricing");
    const baseBreadcrumb = {
      home: tCommon("home"),
      school: tCommon("school"),
    };

    if (slug === "classroom") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "SchoolPages.classroom",
      });
      const values = {
        addedCredits: facts.addedAccountCredits,
        addedStorage: facts.addedAccountStorage,
        maxStorage: facts.maxStorage,
        proStorage: facts.proStorage,
      };
      return {
        breadcrumb: { ...baseBreadcrumb, page: t("eyebrow") },
        copy: {
          closingPricingCta,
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
        messages: mergedMessages,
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

    if (slug === "exams") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "SchoolPages.exams",
      });
      const values = {
        freeAccounts: facts.freeAccounts,
        maxAccounts: facts.maxAccounts,
        proAccounts: facts.proAccounts,
        proPrice: facts.proMonthlyFormatted,
        trialDays: facts.trialDays,
      };
      return {
        breadcrumb: { ...baseBreadcrumb, page: t("eyebrow") },
        copy: {
          closingPricingCta,
          darkLead: t("dark-lead"),
          darkTitle: t("dark-title"),
          eyebrow: t("eyebrow"),
          faqTitle: t("faq-title"),
          heroLead: t("hero-lead"),
          heroTitle: t("hero-title"),
          primaryCta: t("primary-cta", values),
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
        messages: mergedMessages,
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

    if (slug === "insight") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "SchoolPages.insight",
      });
      const values = {
        maxAccounts: facts.maxAccounts,
        trialDays: facts.trialDays,
      };
      return {
        breadcrumb: { ...baseBreadcrumb, page: t("eyebrow") },
        copy: {
          closingPricingCta,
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
        messages: mergedMessages,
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

    if (slug === "parents") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "SchoolPages.parents",
      });
      const values = {
        locales: facts.localeCount,
        trialDays: facts.trialDays,
      };
      return {
        breadcrumb: { ...baseBreadcrumb, page: t("eyebrow") },
        copy: {
          closingPricingCta,
          eyebrow: t("eyebrow"),
          faqTitle: t("faq-title"),
          heroLead: t("hero-lead"),
          heroTitle: t("hero-title"),
          primaryCta: t("primary-cta", values),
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
        messages: mergedMessages,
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

    if (slug === "reports") {
      const t = createTranslator({
        locale: params.locale,
        messages,
        namespace: "SchoolPages.reports",
      });
      const values = {
        proAccounts: facts.proAccounts,
        proPrice: facts.proMonthlyFormatted,
        trialDays: facts.trialDays,
      };
      return {
        breadcrumb: { ...baseBreadcrumb, page: t("eyebrow") },
        copy: {
          closingPricingCta,
          eyebrow: t("eyebrow"),
          faqTitle: t("faq-title"),
          heroLead: t("hero-lead"),
          heroTitle: t("hero-title"),
          primaryCta: t("primary-cta", values),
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
        messages: mergedMessages,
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
      namespace: "SchoolPages.security",
    });
    const values = {
      trialDays: facts.trialDays,
    };
    return {
      breadcrumb: { ...baseBreadcrumb, page: t("eyebrow") },
      copy: {
        closingPricingCta,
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
      messages: mergedMessages,
      proofs: Arr.map(BESPOKE_PROOF_KEYS_4, (key) => ({
        key,
        label: t(`proof.${key}.label`),
        note: t(`proof.${key}.note`),
        value: t(`proof.${key}.value`),
      })),
      slug,
      steps: Arr.map(BESPOKE_STEP_KEYS, (key) => ({
        body: t(`steps.${key}.body`, values),
        key,
        title: t(`steps.${key}.title`),
      })),
      title: t("metadata-title"),
    };
  },
  head: ({ loaderData, params }) =>
    loaderData === undefined
      ? {}
      : createSchoolCapabilityHead(params.locale, loaderData.slug, loaderData),
  component: SchoolCapabilityRoutePage,
});

/** Dispatches to the bespoke Nakafa School capability page component for the matched slug. */
function SchoolCapabilityRoutePage() {
  const { slug } = Route.useLoaderData();
  return Match.value(slug).pipe(
    Match.when("classroom", () => <SchoolClassroomPage />),
    Match.when("exams", () => <SchoolExamsPage />),
    Match.when("insight", () => <SchoolInsightPage />),
    Match.when("parents", () => <SchoolParentsPage />),
    Match.when("reports", () => <SchoolReportsPage />),
    Match.when("security", () => <SchoolSecurityPage />),
    Match.exhaustive
  );
}
