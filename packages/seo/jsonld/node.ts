import { COMPANY_IDENTITY, COMPANY_SERVICE_COUNTRIES } from "@repo/seo/company";
import {
  FOUNDER,
  ORGANIZATION,
  ORGANIZATION_REFERENCE,
} from "@repo/seo/jsonld/constants";
import { toPersonId, toPersonProfileUrl } from "@repo/seo/jsonld/person";
import { Array as Arr, Option, Schema } from "effect";
import type {
  EducationalOrganization,
  ListItem,
  WebSite,
  WithContext,
} from "schema-dts";

/**
 * The names of the site's own organization and the subjects it knows about, in
 * the locale of the page that carries it.
 */
const EducationalOrganizationInput = Schema.Struct({
  alternateName: Schema.String,
  description: Schema.String,
  knowsAbout: Schema.Array(Schema.String),
});

/** One page that a collection lists, with the facts it names. */
const CollectionItem = Schema.Struct({
  description: Schema.optionalKey(Schema.String),
  name: Schema.String,
  url: Schema.String,
});

/** The collection that one index page describes, with each of its pages as a part. */
const CollectionPageInput = Schema.Struct({
  datePublished: Schema.optionalKey(Schema.String),
  description: Schema.String,
  items: Schema.Array(CollectionItem),
  name: Schema.String,
  url: Schema.String,
});

/** The ordered list of entries that one hub or topic page presents. */
const ItemListInput = Schema.Struct({
  description: Schema.String,
  inLanguage: Schema.String,
  items: Schema.Array(CollectionItem),
  name: Schema.String,
  url: Schema.String,
});

/** One question of a FAQ page, with the answer that the page gives it. */
const FaqItem = Schema.Struct({
  answer: Schema.String,
  question: Schema.String,
});

/** The FAQ page that one page answers, with its questions in the order it asks them. */
const FaqPageInput = Schema.Struct({
  inLanguage: Schema.String,
  items: Schema.Array(FaqItem),
  url: Schema.String,
});

/** The Quran surah that one book page describes, with its size. */
const SurahInput = Schema.Struct({
  /** The name of the book in the page's language, such as Al-Qur'an. */
  bookName: Schema.String,
  bookUrl: Schema.String,
  description: Schema.String,
  inLanguage: Schema.String,
  /** What the surah's name means, in the page's language. */
  meaning: Schema.String,
  name: Schema.String,
  position: Schema.Finite,
  url: Schema.String,
});

const PracticeTestInput = Schema.Struct({
  description: Schema.String,
  /** The exam the set prepares for, such as SNBT 2027 UTBK. */
  exam: Schema.String,
  inLanguage: Schema.String,
  name: Schema.String,
  /** The time the set allows, the sum of its sections' limits. */
  timeLimitSeconds: Schema.Finite,
  url: Schema.String,
});

const ContributorsInput = Schema.Struct({
  description: Schema.String,
  inLanguage: Schema.String,
  name: Schema.String,
  people: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      profiles: Schema.Array(Schema.String),
      username: Schema.String,
    })
  ),
  url: Schema.String,
});

/** One monthly price of a plan, in a currency's major units, before tax. */
const PlanOffer = Schema.Struct({
  amount: Schema.Finite,
  currency: Schema.String,
});

const PlanInput = Schema.Struct({
  description: Schema.String,
  image: Schema.String,
  name: Schema.String,
  offers: Schema.Array(PlanOffer),
  url: Schema.String,
});

/** One structured curriculum course page, free for learners. */
const CourseInput = Schema.Struct({
  description: Schema.String,
  educationalLevel: Schema.optionalKey(Schema.String),
  inLanguage: Schema.String,
  name: Schema.String,
  parts: CollectionItem.pipe(Schema.Array, Schema.optionalKey),
  url: Schema.String,
});

/** One web application surface described for search engines and AI answer engines. */
const SoftwareApplicationInput = Schema.Struct({
  description: Schema.String,
  inLanguage: Schema.String,
  isAccessibleForFree: Schema.Boolean,
  name: Schema.String,
  offers: Schema.Array(PlanOffer),
  url: Schema.String,
});

/**
 * The breadcrumb node of a page's visible hierarchy, as plain data for the head
 * seam. An empty hierarchy has no node, because an empty list is invalid JSON-LD.
 */
export function makeBreadcrumbNodes(items: readonly ListItem[]) {
  if (items.length === 0) {
    return [];
  }
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items,
    },
  ];
}

/** The collection node of one index, with each of its pages as a part. */
export function makeCollectionPageNode(input: typeof CollectionPageInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: input.url,
    publisher: ORGANIZATION,
    maintainer: ORGANIZATION,
    hasPart: Arr.map(input.items, (item) => ({ "@type": "WebPage", ...item })),
    ...(input.datePublished === undefined
      ? {}
      : { datePublished: input.datePublished }),
  };
}

/**
 * The ordered ItemList node of one hub or topic page, naming each entry at its
 * canonical 1-based position so search engines and answer services read the
 * exact sequence of lessons.
 *
 * @see https://schema.org/ItemList
 */
export function makeItemListNode(input: typeof ItemListInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    numberOfItems: input.items.length,
    itemListElement: Arr.map(input.items, (item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
      ...(item.description === undefined
        ? {}
        : { description: item.description }),
    })),
  };
}

/** The FAQ page node of one page, with each question and its answer. */
export function makeFaqPageNode(input: typeof FaqPageInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: input.url,
    inLanguage: input.inLanguage,
    mainEntity: Arr.map(input.items, (item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * One paid plan as a service that the organization provides, with its monthly
 * price in each currency, so an answer service can quote what it costs. Every price
 * excludes tax. A plan is a subscription, not merchant goods: as a Product, Google
 * asked it for ratings, shipping and a return policy that a plan does not have.
 *
 * @see https://schema.org/Service
 */
export function makePlanNode(input: typeof PlanInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    image: input.image,
    url: input.url,
    brand: { "@type": "Brand", name: COMPANY_IDENTITY.brandName },
    provider: ORGANIZATION_REFERENCE,
    offers: Arr.map(input.offers, ({ amount, currency }) => ({
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      price: amount,
      priceCurrency: currency,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: amount,
        priceCurrency: currency,
        unitCode: "MON",
        valueAddedTaxIncluded: false,
      },
      url: input.url,
    })),
  };
}

/**
 * One surah as a chapter of the Quran, free to read. A surah has verses and no pages,
 * so its length stands in its description.
 *
 * @see https://schema.org/Chapter
 */
export function makeSurahNode(input: typeof SurahInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "Chapter",
    name: input.name,
    alternateName: input.meaning,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    isAccessibleForFree: true,
    position: input.position,
    isPartOf: {
      "@type": "Book",
      name: input.bookName,
      url: input.bookUrl,
    },
  };
}

/**
 * One try-out set as a learning resource: a practice test for its exam, free to
 * take, in the page's language, with the time its sections allow. It names no
 * question and no answer, so the answer key never stands in the page's source,
 * and Google shows no rich result for it; an answer service reads what it is.
 *
 * @see https://schema.org/LearningResource
 */
export function makePracticeTestNode(input: typeof PracticeTestInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    learningResourceType: "practice test",
    educationalUse: "assessment",
    isAccessibleForFree: true,
    timeRequired: `PT${Math.round(input.timeLimitSeconds / 60)}M`,
    about: { "@type": "Thing", name: input.exam },
    provider: ORGANIZATION_REFERENCE,
  };
}

/**
 * The people who write and build the site, by name and with their public profiles,
 * so an answer service can tell who stands behind a lesson. The page draws them as
 * avatars, whose names are not text.
 */
export function makeContributorsNode(input: typeof ContributorsInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: Arr.map(input.people, (person, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Person",
          "@id": Option.getOrElse(
            toPersonId(person.name),
            () =>
              new URL(`#person-${person.username}`, COMPANY_IDENTITY.url).href
          ),
          name: person.name,
          url: toPersonProfileUrl(input.url, person.name),
          ...(person.profiles.length === 0 ? {} : { sameAs: person.profiles }),
        },
      })),
    },
  };
}

/**
 * The EducationalOrganization node of the site, which names its founder. It
 * extends the organization node, so both describe the same `@id`, and every page
 * of a locale carries it as the reference app's locale layout does.
 *
 * @see https://schema.org/EducationalOrganization
 */
export function makeEducationalOrganizationNode(
  input: typeof EducationalOrganizationInput.Type
): WithContext<EducationalOrganization> {
  return {
    ...ORGANIZATION,
    "@context": "https://schema.org",
    alternateName: input.alternateName,
    areaServed: [...COMPANY_SERVICE_COUNTRIES],
    description: input.description,
    foundingDate: "2021",
    founder: FOUNDER,
    image: COMPANY_IDENTITY.logoUrl,
    knowsAbout: [...input.knowsAbout],
  };
}

/**
 * One curriculum or subject track as a free schema.org Course, naming its
 * language, educational level, and child modules when listed.
 *
 * @see https://schema.org/Course
 */
export function makeCourseNode(input: typeof CourseInput.Type) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage,
    isAccessibleForFree: true,
    provider: ORGANIZATION_REFERENCE,
    ...(input.educationalLevel === undefined
      ? {}
      : { educationalLevel: input.educationalLevel }),
    ...(input.parts === undefined || input.parts.length === 0
      ? {}
      : {
          hasPart: Arr.map(input.parts, (part) => ({
            "@type": "LearningResource",
            ...part,
          })),
        }),
  };
}

/**
 * The Nakafa or Nakafa School web application as a schema.org
 * SoftwareApplication, with its pricing offers in major units.
 *
 * @see https://schema.org/SoftwareApplication
 */
export function makeSoftwareApplicationNode(
  input: typeof SoftwareApplicationInput.Type
) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    applicationCategory: "EducationalApplication",
    description: input.description,
    inLanguage: input.inLanguage,
    isAccessibleForFree: input.isAccessibleForFree,
    name: input.name,
    operatingSystem: "Web",
    publisher: ORGANIZATION_REFERENCE,
    url: input.url,
    offers: Arr.map(input.offers, ({ amount, currency }) => ({
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      price: amount,
      priceCurrency: currency,
      url: input.url,
    })),
  };
}

/** The locale of the site's WebSite node, which names the site in the locale's words. */
export const WebsiteInput = Schema.Struct({
  alternateName: Schema.String,
  description: Schema.String,
  locale: Schema.String,
});

/**
 * The search action of one locale: that locale's search page answers the query
 * that the template names, so a search from a page lands in its own language
 * without a redirect.
 */
function searchActionOf(locale: string) {
  return {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${COMPANY_IDENTITY.url}/${locale}/search?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  } as const;
}

/**
 * The WebSite node of the site, with the search action that the site's search
 * page answers. Every locale page carries it, as the reference app's locale
 * layout does, so search engines can offer the sitelinks search box.
 *
 * @see https://schema.org/WebSite
 */
export function makeWebsiteNode(
  input: typeof WebsiteInput.Type
): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": new URL("#website", COMPANY_IDENTITY.url).href,
    url: COMPANY_IDENTITY.url,
    name: COMPANY_IDENTITY.brandName,
    alternateName: input.alternateName,
    description: input.description,
    publisher: ORGANIZATION_REFERENCE,
    maintainer: ORGANIZATION_REFERENCE,
    inLanguage: input.locale,
    potentialAction: searchActionOf(input.locale),
  };
}
