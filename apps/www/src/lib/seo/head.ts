import {
  LocalizedPath,
  readAlternates,
} from "@repo/internationalization/src/alternates";
import { LocaleSchema } from "@repo/internationalization/src/locale";
import { toPublicPath } from "@repo/internationalization/src/rewrite";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { Array as Arr, Record as Rec, Result, Schema } from "effect";
import { createSEODescription } from "@/lib/seo/descriptions";
import {
  OPEN_GRAPH_LOCALES,
  SOCIAL_IMAGE_SIZE,
  SOCIAL_SITE_NAME,
  SOCIAL_TWITTER_ACCOUNT,
  SocialOpenGraphType,
} from "@/lib/seo/social";
import { createSEOTitle, PageKind } from "@/lib/seo/titles";

/** The social card format that every page uses, with its large image. */
const TWITTER_CARD = "summary_large_image";

/**
 * The robots rule of a page that search engines and answer services may index.
 * Its snippet and image limits are the widest, so every crawler may quote the page.
 */
const ROBOTS_INDEXABLE = "index,follow,max-snippet:-1,max-image-preview:large";

/** The robots rule of a public page kept out of search results while crawlers still follow its links. */
const ROBOTS_NOINDEX_FOLLOW = "noindex,follow";

/** The robots rule of a private or personal page that crawlers neither index nor follow. */
const ROBOTS_PRIVATE = "noindex,nofollow";

/** The googlebot rule of a page that search engines may index, with the image and snippet limits they read. */
const GOOGLEBOT_INDEXABLE =
  "index,follow,max-video-preview:-1,max-image-preview:large,max-snippet:-1";

/** The googlebot rule of a public page kept out of search results while crawlers still follow its links. */
const GOOGLEBOT_NOINDEX_FOLLOW = "noindex,follow,noimageindex";

/** The googlebot rule of a page that no search engine may index, its image included. */
const GOOGLEBOT_PRIVATE = "noindex,nofollow,noimageindex";

/**
 * One alternate link of a head: a locale's address with its `hreflang`, or a
 * representation of the page with its `type`, such as its Markdown version.
 */
export const HeadAlternate = Schema.Struct({
  hreflang: Schema.optionalKey(Schema.String),
  href: Schema.String,
});

/**
 * One JSON-LD script: a single node, or one document that holds several nodes,
 * such as an article and its breadcrumb trail.
 */
const JsonLdDocument = Schema.Union([
  Schema.Record(Schema.String, Schema.Unknown),
  Schema.Array(Schema.Record(Schema.String, Schema.Unknown)),
]);

/** The head of one page, as the builders decide it on the server. */
const SeoHead = Schema.Struct({
  alternates: Schema.Array(HeadAlternate),
  canonical: Schema.optionalKey(Schema.String),
  description: Schema.String,
  googlebot: Schema.Literals([
    GOOGLEBOT_INDEXABLE,
    GOOGLEBOT_NOINDEX_FOLLOW,
    GOOGLEBOT_PRIVATE,
  ]),
  jsonLd: Schema.Array(JsonLdDocument),
  robots: Schema.Literals([
    ROBOTS_INDEXABLE,
    ROBOTS_NOINDEX_FOLLOW,
    ROBOTS_PRIVATE,
  ]),
  social: Schema.Record(Schema.String, Schema.String),
  title: Schema.String,
});

type SeoHead = typeof SeoHead.Type;

/** The facts of one page that decide its head. */
const PageFacts = Schema.Struct({
  absoluteTitle: Schema.optionalKey(Schema.String),
  alternates: HeadAlternate.pipe(Schema.Array, Schema.optionalKey),
  canonicalPath: LocalizedPath,
  description: Schema.String,
  image: Schema.String,
  indexable: Schema.Boolean,
  jsonLd: Schema.Array(JsonLdDocument),
  /** What the page is, which decides whether its title names the site (`createSEOTitle`). */
  kind: PageKind,
  locale: LocaleSchema,
  parts: Schema.String.pipe(Schema.UndefinedOr, Schema.Array),
  /** When `indexable` is false, true emits `noindex,follow` so crawlers still follow links to parent hubs. */
  robotsFollow: Schema.optionalKey(Schema.Boolean),
  type: SocialOpenGraphType,
});

type PageFacts = typeof PageFacts.Type;

/** Resolves the robots and googlebot directives of one page from its indexing flags. */
function resolveRobotsDirectives(
  indexable: boolean,
  robotsFollow: boolean | undefined
) {
  if (indexable) {
    return {
      googlebot: GOOGLEBOT_INDEXABLE,
      robots: ROBOTS_INDEXABLE,
    } as const;
  }
  if (robotsFollow === true) {
    return {
      googlebot: GOOGLEBOT_NOINDEX_FOLLOW,
      robots: ROBOTS_NOINDEX_FOLLOW,
    } as const;
  }
  return {
    googlebot: GOOGLEBOT_PRIVATE,
    robots: ROBOTS_PRIVATE,
  } as const;
}

/**
 * Builds the head of one page from its facts. The title is the site's title
 * budget unless the page names an absolute one. The canonical address comes from
 * the route map, and the alternates are the page's own counterparts when it names
 * them, or else the route map's. An unindexable page says so in its robots and
 * googlebot rules, following links when `robotsFollow` is true. The social card
 * carries one image, its alt text and its size, for Open Graph and Twitter alike,
 * and the Twitter entries name the site account as both site and creator.
 */
export function createSeoHead(facts: PageFacts): SeoHead {
  const title =
    facts.absoluteTitle ??
    createSEOTitle(facts.parts, facts.kind, SOCIAL_SITE_NAME);
  const canonical = new URL(toPublicPath(facts.canonicalPath), SITE_ORIGIN)
    .href;
  const description = createSEODescription([facts.description]);
  const directives = resolveRobotsDirectives(
    facts.indexable,
    facts.robotsFollow
  );
  const image = {
    alt: title,
    height: String(SOCIAL_IMAGE_SIZE.height),
    url: new URL(facts.image, SITE_ORIGIN).href,
    width: String(SOCIAL_IMAGE_SIZE.width),
  };
  return SeoHead.make({
    alternates:
      facts.alternates ??
      Arr.map(readAlternates(facts.canonicalPath), (alternate) => ({
        hreflang: alternate.hreflang,
        href: alternate.href,
      })),
    canonical,
    description,
    googlebot: directives.googlebot,
    jsonLd: [...facts.jsonLd],
    robots: directives.robots,
    social: {
      "og:description": description,
      "og:image": image.url,
      "og:image:alt": image.alt,
      "og:image:height": image.height,
      "og:image:width": image.width,
      "og:locale": OPEN_GRAPH_LOCALES[facts.locale],
      "og:site_name": SOCIAL_SITE_NAME,
      "og:title": title,
      "og:type": facts.type,
      "og:url": canonical,
      "twitter:card": TWITTER_CARD,
      "twitter:creator": SOCIAL_TWITTER_ACCOUNT,
      "twitter:description": description,
      "twitter:image": image.url,
      "twitter:image:alt": image.alt,
      "twitter:site": SOCIAL_TWITTER_ACCOUNT,
      "twitter:title": title,
    },
    title,
  });
}

/**
 * The alternates of a page from its resolved route: the address of each locale
 * with its `hreflang`, then each representation with its `type`. The addresses
 * are absolute, so the head names the same links as the route map does.
 */
export function toHeadAlternates(resolved: {
  readonly languages: Readonly<Record<string, string | undefined>>;
}): readonly (typeof HeadAlternate.Type)[] {
  return Arr.filterMap(Rec.toEntries(resolved.languages), ([hreflang, href]) =>
    href === undefined
      ? Result.failVoid
      : Result.succeed({
          hreflang,
          href: new URL(href, SITE_ORIGIN).href,
        })
  );
}

/**
 * The head of a page that no search engine may index, such as a signed-in
 * screen: its title and description, a noindex rule, and no canonical link,
 * alternates or social entries, because the page has no public address.
 */
export function createPrivateSeoHead(
  facts: Pick<PageFacts, "absoluteTitle" | "description" | "parts">
): SeoHead {
  return SeoHead.make({
    alternates: [],
    description: facts.description,
    googlebot: GOOGLEBOT_PRIVATE,
    jsonLd: [],
    robots: "noindex,nofollow",
    social: {},
    // A page no search engine may index is an account screen, so its title names the site.
    title:
      facts.absoluteTitle ??
      createSEOTitle(facts.parts, "account", SOCIAL_SITE_NAME),
  });
}

/** One alternate link of the router, with only the attributes that the head names. */
function toAlternateLink({ hreflang, href }: typeof HeadAlternate.Type) {
  return {
    href,
    rel: "alternate",
    ...(hreflang === undefined ? {} : { hreflang }),
  };
}

/**
 * Maps a head to the head entries of the router. The mapping keeps the order of
 * the page: the canonical link, the alternates, the title and description, the
 * robots and googlebot rules, the social entries, and the JSON-LD scripts. A
 * page without a canonical address names none. Twitter entries are named, and
 * Open Graph entries carry a property.
 */
export function toRouterHead(head: SeoHead) {
  return {
    links: [
      ...(head.canonical === undefined
        ? []
        : [{ href: head.canonical, rel: "canonical" }]),
      ...Arr.map(head.alternates, toAlternateLink),
    ],
    meta: [
      { title: head.title },
      { content: head.description, name: "description" },
      { content: head.robots, name: "robots" },
      { content: head.googlebot, name: "googlebot" },
      ...Arr.map(Rec.toEntries(head.social), ([key, content]) =>
        key.startsWith("twitter:")
          ? { content, name: key }
          : { content, property: key }
      ),
      ...Arr.map(head.jsonLd, (node) => ({ "script:ld+json": node })),
    ],
  };
}
