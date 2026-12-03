import { LocaleSchema } from "@repo/internationalization/src/locale";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeFaqPageNode,
  makePlanNode,
} from "@repo/seo/jsonld/node";
import { Array as Arr, Schema } from "effect";
import { MarketingFaqItemSchema } from "@/lib/marketing/faq";
import { schoolProductOffers } from "@/lib/marketing/school";
import {
  COMPARE_SLUGS,
  CONSUMER_FEATURE_SLUGS,
  SCHOOL_CAPABILITY_SLUGS,
} from "@/lib/marketing/slugs";
import { getAppSocialArtwork } from "@/lib/og/app";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";

const BreadcrumbEntrySchema = Schema.Struct({
  name: Schema.String,
  path: Schema.String,
});

const FeatureHeadDataSchema = Schema.Struct({
  breadcrumb: Schema.Struct({
    home: Schema.String,
    page: Schema.String,
  }),
  description: Schema.String,
  faqs: Schema.Array(MarketingFaqItemSchema),
  title: Schema.String,
});
type FeatureHeadData = typeof FeatureHeadDataSchema.Type;

const SchoolHeadDataSchema = Schema.Struct({
  breadcrumb: Schema.Struct({
    home: Schema.String,
    page: Schema.String,
    school: Schema.String,
  }),
  description: Schema.String,
  faqs: Schema.Array(MarketingFaqItemSchema),
  title: Schema.String,
});
type SchoolHeadData = typeof SchoolHeadDataSchema.Type;

const CompareHeadDataSchema = Schema.Struct({
  breadcrumb: Schema.Struct({
    home: Schema.String,
    page: Schema.String,
    school: Schema.String,
  }),
  description: Schema.String,
  faqs: Schema.Array(MarketingFaqItemSchema),
  profile: Schema.Struct({
    category: Schema.Literals(["consumer", "school"]),
    slug: Schema.Literals(COMPARE_SLUGS),
  }),
  title: Schema.String,
});
type CompareHeadData = typeof CompareHeadDataSchema.Type;

const MarketingHeadInputSchema = Schema.Struct({
  breadcrumbs: Schema.Array(BreadcrumbEntrySchema),
  description: Schema.String,
  faqs: Schema.Array(MarketingFaqItemSchema),
  includeSchoolOffers: Schema.Boolean,
  locale: LocaleSchema,
  path: Schema.TemplateLiteral(["/", Schema.String]),
  title: Schema.String,
});
type MarketingHeadInput = typeof MarketingHeadInputSchema.Type;

const ConsumerFeatureSlugSchema = Schema.Literals(CONSUMER_FEATURE_SLUGS);
type ConsumerFeatureSlug = typeof ConsumerFeatureSlugSchema.Type;

const SchoolCapabilitySlugSchema = Schema.Literals(SCHOOL_CAPABILITY_SLUGS);
type SchoolCapabilitySlug = typeof SchoolCapabilitySlugSchema.Type;

/** Builds the shared SEO head, breadcrumbs, FAQ JSON-LD, and optional School offers for one marketing page. */
function buildMarketingHead(input: MarketingHeadInput) {
  const canonicalPath = `/${input.locale}${input.path}` as const;
  const url = `${COMPANY_IDENTITY.url}${canonicalPath}`;
  const image = getAppSocialArtwork({
    key: input.includeSchoolOffers ? "school" : "landing",
    locale: input.locale,
    publicPath: input.includeSchoolOffers ? "school" : "",
  });
  return toRouterHead(
    createSeoHead({
      canonicalPath,
      description: input.description,
      image,
      indexable: true,
      jsonLd: [
        ...makeBreadcrumbNodes(
          createBreadcrumbItems(input.locale, [...input.breadcrumbs])
        ),
        makeFaqPageNode({
          inLanguage: input.locale,
          items: input.faqs,
          url,
        }),
        ...(input.includeSchoolOffers
          ? Arr.map(schoolProductOffers, (product) =>
              makePlanNode({
                description: input.description,
                image: new URL(image, COMPANY_IDENTITY.url).href,
                name: product.name,
                offers: product.offers,
                url: `${COMPANY_IDENTITY.url}/${input.locale}/school/pricing`,
              })
            )
          : []),
      ],
      kind: "marketing",
      locale: input.locale,
      parts: [input.title],
      type: "website",
    })
  );
}

/** Builds the router head, canonical tags, breadcrumbs, and FAQ JSON-LD for a consumer feature page. */
export function createFeaturePageHead(
  locale: typeof LocaleSchema.Type,
  slug: ConsumerFeatureSlug,
  data: FeatureHeadData
) {
  const path = `/features/${slug}` as const;
  return buildMarketingHead({
    breadcrumbs: [
      { name: data.breadcrumb.home, path: "" },
      { name: data.breadcrumb.page, path },
    ],
    description: data.description,
    faqs: data.faqs,
    includeSchoolOffers: false,
    locale,
    path,
    title: data.title,
  });
}

/** Builds the router head, breadcrumbs, FAQ JSON-LD, and School plan offers for a School capability page. */
export function createSchoolCapabilityHead(
  locale: typeof LocaleSchema.Type,
  slug: SchoolCapabilitySlug,
  data: SchoolHeadData
) {
  const path = `/school/${slug}` as const;
  return buildMarketingHead({
    breadcrumbs: [
      { name: data.breadcrumb.home, path: "" },
      { name: data.breadcrumb.school, path: "/school" },
      { name: data.breadcrumb.page, path },
    ],
    description: data.description,
    faqs: data.faqs,
    includeSchoolOffers: true,
    locale,
    path,
    title: data.title,
  });
}

/** Builds the router head, breadcrumbs, FAQ JSON-LD, and optional School plan offers for a comparison page. */
export function createComparePageHead(
  locale: typeof LocaleSchema.Type,
  data: CompareHeadData
) {
  const isSchool = data.profile.category === "school";
  const path = `/compare/${data.profile.slug}` as const;
  return buildMarketingHead({
    breadcrumbs: isSchool
      ? [
          { name: data.breadcrumb.home, path: "" },
          { name: data.breadcrumb.school, path: "/school" },
          { name: data.breadcrumb.page, path },
        ]
      : [
          { name: data.breadcrumb.home, path: "" },
          { name: data.breadcrumb.page, path },
        ],
    description: data.description,
    faqs: data.faqs,
    includeSchoolOffers: isSchool,
    locale,
    path,
    title: data.title,
  });
}
