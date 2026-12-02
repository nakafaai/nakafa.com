import { ContentAuthorSchema } from "@nakafa/aksara-contracts/content";
import { PublicationDatesSchema } from "@nakafa/aksara-contracts/date";
import { ActiveAppLocaleCodeSchema } from "@nakafa/aksara-contracts/locale";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import { ORGANIZATION_ID } from "@repo/seo/jsonld/constants";
import { toPersonId, toPersonUrl } from "@repo/seo/jsonld/person";
import { CONTENT_LICENSE_URL } from "@repo/seo/license";
import { Array as Arr, DateTime, Option, Result, Schema } from "effect";

const SCHEMA_ORG = "https://schema.org";

/** Text that search engines may show exactly as written. */
const TextSchema = Schema.Trimmed.check(Schema.isNonEmpty());

/** Absolute URL on the canonical Nakafa origin. */
const SiteUrlSchema = Schema.String.check(
  Schema.makeFilter(
    (value) =>
      URL.canParse(value) && new URL(value).origin === COMPANY_IDENTITY.url,
    { message: "Expected an absolute URL on the Nakafa origin." }
  )
);

/**
 * The start of a UTC day as an ISO 8601 date and time. Aksara dates content by
 * the UTC day it was published or changed, and Google reads `datePublished` and
 * `dateModified` as a DateTime with its time zone.
 *
 * @see https://developers.google.com/search/docs/appearance/structured-data/article#article-types
 */
const START_OF_UTC_DAY = /^\d{4}-\d{2}-\d{2}T00:00:00\.000Z$/u;

const DayStartSchema = Schema.String.check(Schema.isPattern(START_OF_UTC_DAY));

/** The DateTime at which an authored UTC day begins, such as `2025-05-10T00:00:00.000Z`. */
function toDayStart(date: string) {
  return DateTime.formatIso(DateTime.makeUnsafe(date));
}

const PersonSchema = Schema.Struct({
  "@id": Schema.optionalKey(SiteUrlSchema),
  "@type": Schema.Literal("Person"),
  name: TextSchema,
  url: SiteUrlSchema,
});

/** Links the article to the one organization node the root layout renders. */
const PublisherSchema = Schema.Struct({
  "@type": Schema.Literal("EducationalOrganization"),
  "@id": SiteUrlSchema,
  name: TextSchema,
  url: SiteUrlSchema,
});

/** Absolute HTTP(S) URL for an external scholarly citation, such as a DOI or JSTOR link. */
const ExternalUrlSchema = Schema.String.check(
  Schema.makeFilter(
    (value) => {
      if (!URL.canParse(value)) {
        return false;
      }
      const { protocol } = new URL(value);
      return protocol === "https:" || protocol === "http:";
    },
    { message: "Expected an absolute HTTP or HTTPS URL." }
  )
);

/** One external scholarly source cited by an article. */
const CitationSchema = Schema.Struct({
  "@type": Schema.Literal("CreativeWork"),
  author: Schema.optionalKey(TextSchema),
  datePublished: Schema.optionalKey(TextSchema),
  isPartOf: Schema.optionalKey(TextSchema),
  name: TextSchema,
  url: Schema.optionalKey(ExternalUrlSchema),
});

/**
 * The Article and ScholarlyArticle properties Google Search recommends
 * (authors, dates, headline, and a representative image), plus the schema.org
 * description, language, canonical URL, and scholarly citations when present.
 *
 * @see https://developers.google.com/search/docs/appearance/structured-data/article
 * @see https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data#structured-data-vocabulary-and-format
 */
const ArticleSchema = Schema.Struct({
  "@context": Schema.Literal(SCHEMA_ORG),
  "@type": Schema.Literals(["Article", "ScholarlyArticle"]),
  author: Schema.NonEmptyArray(Schema.Union([PersonSchema, PublisherSchema])),
  citation: CitationSchema.pipe(Schema.NonEmptyArray, Schema.optionalKey),
  dateModified: Schema.optionalKey(DayStartSchema),
  datePublished: DayStartSchema,
  description: Schema.optionalKey(TextSchema),
  headline: TextSchema,
  image: SiteUrlSchema,
  inLanguage: ActiveAppLocaleCodeSchema,
  isAccessibleForFree: Schema.Literal(true),
  license: Schema.Literal(CONTENT_LICENSE_URL),
  publisher: PublisherSchema,
  url: SiteUrlSchema,
}).pipe(
  Schema.check(
    Schema.makeFilter(
      (article) =>
        article.dateModified === undefined ||
        article.dateModified > article.datePublished,
      { message: "Expected dateModified to be later than datePublished." }
    )
  )
);

const ListItemSchema = Schema.Struct({
  "@type": Schema.Literal("ListItem"),
  item: SiteUrlSchema,
  name: TextSchema,
  position: Schema.Int,
});

/** @see https://developers.google.com/search/docs/appearance/structured-data/breadcrumb */
const BreadcrumbListSchema = Schema.Struct({
  "@context": Schema.Literal(SCHEMA_ORG),
  "@type": Schema.Literal("BreadcrumbList"),
  itemListElement: Schema.Array(ListItemSchema).check(
    Schema.isMinLength(2),
    Schema.makeFilter(
      (items) => Arr.every(items, (item, index) => item.position === index + 1),
      { message: "Expected breadcrumb positions to count from 1." }
    )
  ),
});

/**
 * One JSON-LD document for a published article page: its Article and one
 * breadcrumb trail for each path that reaches the page, each ending at the same
 * canonical URL. Google reads several trails of one page.
 *
 * @see https://developers.google.com/search/docs/appearance/structured-data/breadcrumb#example
 */
export const ArticleJsonLdSchema = Schema.TupleWithRest(
  Schema.Tuple([ArticleSchema, BreadcrumbListSchema]),
  [BreadcrumbListSchema]
).check(
  Schema.makeFilter(
    ([article, ...breadcrumbs]) =>
      Arr.every(breadcrumbs, (breadcrumb) =>
        Option.exists(
          Arr.last(breadcrumb.itemListElement),
          (item) => item.item === article.url
        )
      ),
    { message: "Expected the breadcrumb to end at the article URL." }
  )
);
export type ArticleJsonLd = typeof ArticleJsonLdSchema.Type;

/** One breadcrumb ancestor, addressed by its localized site path. */
const ArticleCrumbSchema = Schema.Struct({
  name: Schema.String,
  path: Schema.String,
});

/** One scholarly reference attached to an article. */
const ArticleCitationInputSchema = Schema.Struct({
  authors: Schema.optional(Schema.String),
  publication: Schema.optional(Schema.String),
  title: Schema.String,
  url: Schema.optional(Schema.String),
  year: Schema.optional(Schema.Union([Schema.String, Schema.Finite])),
});

const ArticleJsonLdInputSchema = Schema.Struct({
  authors: Schema.Array(ContentAuthorSchema),
  /** Academic or primary-source references cited by the article. When non-empty, emits `ScholarlyArticle` with `citation`. */
  citations: ArticleCitationInputSchema.pipe(Schema.Array, Schema.optional),
  dates: PublicationDatesSchema,
  description: Schema.optional(Schema.String),
  headline: Schema.String,
  /** Site path of the page's social image, which represents the content. */
  image: Schema.String,
  locale: ActiveAppLocaleCodeSchema,
  /** Canonical localized path of the page, such as `/id/materi/...`. */
  path: Schema.String,
  /**
   * Visible ancestors from the site root, one list for each path that reaches the
   * page, such as each curriculum that places a lesson. The page ends every trail.
   */
  trails: ArticleCrumbSchema.pipe(Schema.Array, Schema.NonEmptyArray),
});

/** Signed content fields that describe one published article page. */
export type ArticleJsonLdInput = typeof ArticleJsonLdInputSchema.Type;

/** One curriculum place that a lesson teaches, addressed by its localized site path. */
const LessonAlignmentSchema = Schema.Struct({
  /** The curriculum, such as Kurikulum Merdeka. */
  framework: Schema.String,
  path: Schema.String,
  /** The unit of the curriculum that holds the lesson. */
  target: Schema.String,
  /** The level of the curriculum that holds the unit, such as Kelas 12, when the curriculum names one. */
  level: Schema.optionalKey(Schema.String),
});

/** Resolves one localized site path against the canonical origin. */
function toSiteUrl(path: string) {
  return new URL(path, COMPANY_IDENTITY.url).href;
}

/** Normalizes optional trimmed text for JSON-LD output. */
function toNonEmptyText(value: string | number | undefined) {
  if (value === undefined) {
    return;
  }
  const trimmed = String(value).trim();
  return trimmed === "" ? undefined : trimmed;
}

/** Converts article references into schema.org CreativeWork citation nodes. */
function toCitationNodes(
  citations: ArticleJsonLdInput["citations"]
): readonly (typeof CitationSchema.Type)[] {
  if (citations === undefined) {
    return [];
  }
  return Arr.filterMap(citations, (item) => {
    const name = toNonEmptyText(item.title);
    if (name === undefined) {
      return Result.failVoid;
    }
    const author = toNonEmptyText(item.authors);
    const datePublished = toNonEmptyText(item.year);
    const isPartOf = toNonEmptyText(item.publication);
    const rawUrl = toNonEmptyText(item.url);
    const url =
      rawUrl !== undefined && Schema.is(ExternalUrlSchema)(rawUrl)
        ? rawUrl
        : undefined;
    return Result.succeed({
      "@type": "CreativeWork" as const,
      name,
      ...(author === undefined ? {} : { author }),
      ...(datePublished === undefined ? {} : { datePublished }),
      ...(isPartOf === undefined ? {} : { isPartOf }),
      ...(url === undefined ? {} : { url }),
    });
  });
}

/** Builds one schema.org Person author linked to the localized contributor anchor. */
function toAuthorPerson(locale: string, name: string) {
  const id = toPersonId(name);
  return {
    "@type": "Person" as const,
    ...(Option.isSome(id) ? { "@id": id.value } : {}),
    name,
    url: toPersonUrl(locale, name),
  };
}

/**
 * Builds the page's JSON-LD from signed content that is already verified, so
 * rendering never fails on structured data. `ArticleJsonLdSchema` is the
 * published contract: unit tests hold this builder to it, and the browser
 * suite decodes the rendered lessons and articles it pins with it.
 */
export function makeArticleJsonLd(input: ArticleJsonLdInput): ArticleJsonLd {
  const url = toSiteUrl(input.path);
  const [firstAuthor, ...otherAuthors] = Arr.map(input.authors, ({ name }) =>
    toAuthorPerson(input.locale, name)
  );
  const publisher = {
    "@type": "EducationalOrganization" as const,
    "@id": ORGANIZATION_ID,
    name: COMPANY_IDENTITY.brandName,
    url: COMPANY_IDENTITY.url,
  };
  const page = { name: input.headline, path: input.path };
  const toBreadcrumb = (
    trail: ArticleJsonLdInput["trails"][number]
  ): typeof BreadcrumbListSchema.Type => ({
    "@context": SCHEMA_ORG,
    "@type": "BreadcrumbList" as const,
    itemListElement: Arr.map([...trail, page], (crumb, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: crumb.name,
      item: toSiteUrl(crumb.path),
    })),
  });
  const [firstTrail, ...otherTrails] = input.trails;
  const citations = toCitationNodes(input.citations);
  const [firstCitation, ...otherCitations] = citations;

  return [
    {
      "@context": SCHEMA_ORG,
      "@type": firstCitation === undefined ? "Article" : "ScholarlyArticle",
      url,
      headline: input.headline,
      image: toSiteUrl(input.image),
      ...(input.description === undefined
        ? {}
        : { description: input.description }),
      ...(firstCitation === undefined
        ? {}
        : { citation: [firstCitation, ...otherCitations] }),
      inLanguage: input.locale,
      isAccessibleForFree: true,
      license: CONTENT_LICENSE_URL,
      datePublished: toDayStart(input.dates.datePublished),
      ...(input.dates.dateModified === undefined
        ? {}
        : { dateModified: toDayStart(input.dates.dateModified) }),
      // A page that names no person, such as a policy, is the organization's own.
      author:
        firstAuthor === undefined
          ? [publisher]
          : [firstAuthor, ...otherAuthors],
      publisher,
    },
    toBreadcrumb(firstTrail),
    ...Arr.map(otherTrails, toBreadcrumb),
  ];
}

/**
 * The lesson as a learning resource, a node of its own at the Article's address:
 * Google reads the Article, and an answer service reads what a lesson teaches and
 * in which language, which curricula and levels it belongs to, what it is about
 * (`about`, its topic), who wrote it, and that it is free to read and cite.
 *
 * @see https://schema.org/LearningResource
 * @see https://schema.org/AlignmentObject
 */
export function makeLearningResourceNode(
  input: ArticleJsonLdInput,
  alignments: readonly (typeof LessonAlignmentSchema.Type)[],
  about: readonly string[]
) {
  const levels = Arr.dedupe(
    Arr.filterMap(alignments, ({ level }) =>
      level === undefined ? Result.failVoid : Result.succeed(level)
    )
  );
  return {
    "@context": SCHEMA_ORG,
    "@type": "LearningResource",
    url: toSiteUrl(input.path),
    name: input.headline,
    headline: input.headline,
    ...(input.description === undefined
      ? {}
      : { description: input.description }),
    inLanguage: input.locale,
    learningResourceType: "lesson",
    ...(Arr.isReadonlyArrayEmpty(levels) ? {} : { educationalLevel: levels }),
    ...(Arr.isReadonlyArrayEmpty(about)
      ? {}
      : {
          about: Arr.map(Arr.dedupe(about), (name) => ({
            "@type": "Thing",
            name,
          })),
        }),
    isAccessibleForFree: true,
    license: CONTENT_LICENSE_URL,
    datePublished: toDayStart(input.dates.datePublished),
    ...(input.dates.dateModified === undefined
      ? {}
      : { dateModified: toDayStart(input.dates.dateModified) }),
    author: Arr.map(input.authors, ({ name }) =>
      toAuthorPerson(input.locale, name)
    ),
    ...(alignments.length === 0
      ? {}
      : {
          educationalAlignment: Arr.map(
            alignments,
            ({ framework, path, target }) => ({
              "@type": "AlignmentObject",
              alignmentType: "teaches",
              educationalFramework: framework,
              targetName: target,
              targetUrl: toSiteUrl(path),
            })
          ),
        }),
    provider: { "@id": ORGANIZATION_ID },
  };
}
