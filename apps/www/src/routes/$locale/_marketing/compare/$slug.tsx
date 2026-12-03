import { buttonVariants } from "@repo/design-system/lib/button";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeFaqPageNode,
  makePlanNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Array as Arr, Match, Option } from "effect";
import { useLocale, useMessages, useTimeZone } from "use-intl";
import { createTranslator } from "use-intl/core";
import { FaqAccordion } from "@/components/marketing/about/faq/accordion";
import { homeSections } from "@/components/marketing/about/later";
import { schoolSections } from "@/components/marketing/school/later";
import { openLaterCode } from "@/components/marketing/shared/code";
import type {
  CompareFitPoint,
  CompareMatrixRow,
} from "@/components/marketing/shared/compare";
import {
  CompareMatrix,
  CompareVerdict,
} from "@/components/marketing/shared/compare";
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
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import { MessagesProvider } from "@/lib/i18n/provider";
import type {
  CompareDestination,
  CompareWidget,
} from "@/lib/marketing/compare";
import {
  COMPARE_FIT_KEYS,
  COMPARE_MATRIX_KEYS,
  decodeCompareSlug,
  readCompareProfile,
} from "@/lib/marketing/compare";
import type { MarketingFaqItem } from "@/lib/marketing/faq";
import {
  BESPOKE_FAQ_KEYS,
  readConsumerFactsForLocale,
  readSchoolFactsForLocale,
} from "@/lib/marketing/features";
import { schoolProductOffers } from "@/lib/marketing/school";
import { getAppSocialArtwork } from "@/lib/og/app";
import { Link, TargetLink } from "@/lib/routing/link";
import { TRYOUT_TARGET } from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

const COMPARE_BASE_NAMESPACES = ["Common", "Compare"] as const;
const COMPARE_SCHOOL_NAMESPACES = [
  "SchoolSite",
  "Classroom",
  "Editor",
  "Emoji",
  "Exams",
] as const;

/** Preloads the code for one live interactive showcase widget used by a comparison page. */
function openCompareWidget(widget: CompareWidget) {
  return Match.value(widget).pipe(
    Match.when("home-lesson", () => openLaterCode(homeSections.lesson)),
    Match.when("home-nina", () => openLaterCode(homeSections.nina)),
    Match.when("home-tryout", () => openLaterCode(homeSections.tryout)),
    Match.when("school-exams", () => openLaterCode(schoolSections.exams)),
    Match.when("school-forum", () => openLaterCode(schoolSections.forum)),
    Match.when("school-player", () => openLaterCode(schoolSections.player)),
    Match.exhaustive
  );
}

/** Dynamic buyer-intent comparison route serving all nine Nakafa vs competitor pages across four locales. */
export const Route = createFileRoute("/$locale/_marketing/compare/$slug")({
  beforeLoad: async ({ params, preload }) => {
    const slugOption = decodeCompareSlug(params.slug);
    if (Option.isNone(slugOption)) {
      throw notFound();
    }
    if (!preload) {
      const profile = readCompareProfile(slugOption.value);
      await Promise.all([
        Promise.all(Arr.map(profile.widgets, openCompareWidget)),
        profile.category === "school"
          ? openLaterCode(schoolSections.closing)
          : openLaterCode(homeSections.closing),
      ]);
    }
  },
  loader: async ({ params }) => {
    const slugOption = decodeCompareSlug(params.slug);
    if (Option.isNone(slugOption)) {
      throw notFound();
    }
    const slug = slugOption.value;
    const profile = readCompareProfile(slug);
    const [baseMessages, schoolMessages] = await Promise.all([
      readStaticData(readRouteMessages, {
        locale: params.locale,
        namespaces: COMPARE_BASE_NAMESPACES,
      }),
      profile.usesSchoolWidgets
        ? readStaticData(readRouteMessages, {
            locale: params.locale,
            namespaces: COMPARE_SCHOOL_NAMESPACES,
          })
        : Promise.resolve({}),
    ]);
    const messages = { ...baseMessages, ...schoolMessages };
    const t = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Compare",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    const closingPricingCta =
      profile.category === "school"
        ? createTranslator({
            locale: params.locale,
            messages,
            namespace: "SchoolSite",
          })("hero-pricing")
        : "";
    const consumerFacts = readConsumerFactsForLocale(params.locale);
    const schoolFacts = readSchoolFactsForLocale(params.locale);
    const nakafaLabel = t(
      profile.category === "school"
        ? "shared.nakafa-school"
        : "shared.nakafa-consumer"
    );
    const values = {
      competitor: profile.competitor,
      freeCredits: consumerFacts.freeDailyCredits,
      locales: consumerFacts.localeCount,
      nakafa: nakafaLabel,
      proCredits: consumerFacts.proMonthlyCredits,
      proPrice: consumerFacts.monthlyFormatted,
      schoolFreeAccounts: schoolFacts.freeAccounts,
      schoolMaxAccounts: schoolFacts.maxAccounts,
      schoolProAccounts: schoolFacts.proAccounts,
      schoolProPrice: schoolFacts.proMonthlyFormatted,
      schoolProStorage: schoolFacts.proStorage,
      trialDays: schoolFacts.trialDays,
    };
    return {
      breadcrumb: {
        home: tCommon("home"),
        page: t(`${slug}.metadata-title`),
        school: tCommon("school"),
      },
      copy: {
        closingPricingCta,
        competitorLabel: profile.competitor,
        dimensionLabel: t("shared.dimension"),
        eyebrow: t(
          profile.category === "school"
            ? "shared.eyebrow-school"
            : "shared.eyebrow-consumer"
        ),
        faqTitle: t("shared.faq-title", values),
        fitEyebrow: t("shared.fit-eyebrow"),
        fitTitle: t("shared.fit-title"),
        heroLead: t(`${slug}.hero-lead`, values),
        heroTitle: t(`${slug}.hero-title`, values),
        matrixSubtitle: t("shared.matrix-subtitle", values),
        matrixTitle: t("shared.matrix-title", values),
        methodology: t("shared.methodology", values),
        nakafaLabel,
        primaryCta: t(`${slug}.primary-cta`, values),
        secondaryCta: t(`${slug}.secondary-cta`, values),
        whenCompetitor: t("shared.when-competitor", values),
        whenNakafa: t("shared.when-nakafa", values),
      },
      description: t(`${slug}.metadata-description`),
      faqs: Arr.map(
        BESPOKE_FAQ_KEYS,
        (key): MarketingFaqItem => ({
          answer: t(`${slug}.faq.${key}.answer`, values),
          question: t(`${slug}.faq.${key}.question`, values),
        })
      ),
      matrixRows: Arr.map(
        COMPARE_MATRIX_KEYS,
        (key): CompareMatrixRow => ({
          competitor: t(`${slug}.rows.${key}.competitor`),
          dimension: t(`${slug}.rows.${key}.dimension`),
          key,
          nakafa: t(`${slug}.rows.${key}.nakafa`, values),
        })
      ),
      messages,
      profile: {
        category: profile.category,
        primaryDestination: profile.primaryDestination,
        secondaryDestination: profile.secondaryDestination,
        slug: profile.slug,
        widgets: profile.widgets,
      },
      title: t(`${slug}.metadata-title`),
      verdict: {
        competitorPoints: Arr.map(
          COMPARE_FIT_KEYS,
          (key): CompareFitPoint => ({
            key,
            text: t(`${slug}.verdict.competitor-${key}`, values),
          })
        ),
        competitorSummary: t(`${slug}.verdict.competitor-summary`, values),
        nakafaPoints: Arr.map(
          COMPARE_FIT_KEYS,
          (key): CompareFitPoint => ({
            key,
            text: t(`${slug}.verdict.nakafa-${key}`, values),
          })
        ),
        nakafaSummary: t(`${slug}.verdict.nakafa-summary`, values),
      },
    };
  },
  head: ({ loaderData, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    const { profile } = loaderData;
    const isSchool = profile.category === "school";
    const canonicalPath = `/${params.locale}/compare/${profile.slug}` as const;
    const url = `${COMPANY_IDENTITY.url}${canonicalPath}`;
    const image = getAppSocialArtwork({
      key: isSchool ? "school" : "landing",
      locale: params.locale,
      publicPath: isSchool ? "school" : "",
    });
    const breadcrumbTrail = isSchool
      ? [
          { name: loaderData.breadcrumb.home, path: "" },
          { name: loaderData.breadcrumb.school, path: "/school" },
          {
            name: loaderData.breadcrumb.page,
            path: `/compare/${profile.slug}`,
          },
        ]
      : [
          { name: loaderData.breadcrumb.home, path: "" },
          {
            name: loaderData.breadcrumb.page,
            path: `/compare/${profile.slug}`,
          },
        ];
    return toRouterHead(
      createSeoHead({
        canonicalPath,
        description: loaderData.description,
        image,
        indexable: true,
        jsonLd: [
          ...makeBreadcrumbNodes(
            createBreadcrumbItems(params.locale, breadcrumbTrail)
          ),
          makeFaqPageNode({
            inLanguage: params.locale,
            items: loaderData.faqs,
            url,
          }),
          ...(isSchool
            ? Arr.map(schoolProductOffers, (product) =>
                makePlanNode({
                  description: loaderData.description,
                  image: new URL(image, COMPANY_IDENTITY.url).href,
                  name: product.name,
                  offers: product.offers,
                  url: `${COMPANY_IDENTITY.url}/${params.locale}/school/pricing`,
                })
              )
            : []),
        ],
        kind: "marketing",
        locale: params.locale,
        parts: [loaderData.title],
        type: "website",
      })
    );
  },
  component: ComparePage,
});

/** Renders one typed CTA destination link inside a comparison hero. */
function CompareActionLink({
  destination,
  label,
  variant = "default",
}: {
  destination: CompareDestination;
  label: string;
  variant?: "default" | "outline";
}) {
  const className = buttonVariants({ size: "lg", variant });
  return Match.value(destination).pipe(
    Match.when("chat", () => (
      <Link className={className} to="/$locale/chat">
        {label}
      </Link>
    )),
    Match.when("curricula", () => (
      <Link className={className} to="/$locale/curricula">
        {label}
      </Link>
    )),
    Match.when("pricing", () => (
      <Link className={className} to="/$locale/pricing">
        {label}
      </Link>
    )),
    Match.when("school", () => (
      <Link className={className} to="/$locale/school">
        {label}
      </Link>
    )),
    Match.when("school-new", () => (
      <Link className={className} to="/$locale/school/new">
        {label}
      </Link>
    )),
    Match.when("school-pricing", () => (
      <Link className={className} to="/$locale/school/pricing">
        {label}
      </Link>
    )),
    Match.when("tryout", () => (
      <TargetLink
        activeOptions={EXACT_ACTIVE_OPTIONS}
        className={className}
        target={TRYOUT_TARGET}
      >
        {label}
      </TargetLink>
    )),
    Match.exhaustive
  );
}

/** Renders one competitor-relevant live interactive Nakafa widget through `LaterSection`. */
function CompareShowcaseWidget({ widget }: { widget: CompareWidget }) {
  return Match.value(widget).pipe(
    Match.when("home-lesson", () => (
      <LaterSection code={homeSections.lesson}>
        {(Lesson) => <Lesson />}
      </LaterSection>
    )),
    Match.when("home-nina", () => (
      <LaterSection code={homeSections.nina}>
        {(NinaSection) => <NinaSection />}
      </LaterSection>
    )),
    Match.when("home-tryout", () => (
      <LaterSection code={homeSections.tryout}>
        {(Tryout) => <Tryout />}
      </LaterSection>
    )),
    Match.when("school-exams", () => (
      <LaterSection code={schoolSections.exams}>
        {(SchoolExams) => <SchoolExams />}
      </LaterSection>
    )),
    Match.when("school-forum", () => (
      <LaterSection code={schoolSections.forum}>
        {(SchoolForum) => <SchoolForum />}
      </LaterSection>
    )),
    Match.when("school-player", () => (
      <LaterSection code={schoolSections.player}>
        {(SchoolPlayer) => <SchoolPlayer />}
      </LaterSection>
    )),
    Match.exhaustive
  );
}

/** Renders one bespoke Nakafa vs competitor comparison page with matrix, honest fit verdict, live widgets, and FAQ. */
function ComparePage() {
  const { copy, faqs, matrixRows, messages, profile, verdict } =
    Route.useLoaderData();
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
              <CompareActionLink
                destination={profile.primaryDestination}
                label={copy.primaryCta}
              />
              <CompareActionLink
                destination={profile.secondaryDestination}
                label={copy.secondaryCta}
                variant="outline"
              />
            </HeroActions>
          </HeroCopy>
        </MarketingHero>

        <CompareMatrix
          competitorLabel={copy.competitorLabel}
          dimensionLabel={copy.dimensionLabel}
          methodologyNote={copy.methodology}
          nakafaLabel={copy.nakafaLabel}
          rows={matrixRows}
          subtitle={copy.matrixSubtitle}
          title={copy.matrixTitle}
        />

        <CompareVerdict
          competitorPoints={verdict.competitorPoints}
          competitorSummary={verdict.competitorSummary}
          competitorTitle={copy.whenCompetitor}
          eyebrow={copy.fitEyebrow}
          nakafaPoints={verdict.nakafaPoints}
          nakafaSummary={verdict.nakafaSummary}
          nakafaTitle={copy.whenNakafa}
          title={copy.fitTitle}
        />

        {Arr.map(profile.widgets, (widget) => (
          <CompareShowcaseWidget key={widget} widget={widget} />
        ))}

        <MarketingFaq title={copy.faqTitle} titleId="compare-faq-title">
          <FaqAccordion faqs={faqs} openFirst />
        </MarketingFaq>

        {profile.category === "school" ? (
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
        ) : (
          <LaterSection code={homeSections.closing}>
            {(Closing) => <Closing />}
          </LaterSection>
        )}
      </div>
    </MessagesProvider>
  );
}
