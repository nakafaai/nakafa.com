import type { MaterialLessonProjection } from "@nakafa/aksara-contracts/projection/material";
import { compareSitemapPaths } from "@repo/backend/confect/contentRelease/sitemap";
import type { PresentedMaterialDomain } from "@repo/contents/taxonomy";
import { isPresentedMaterialDomain } from "@repo/contents/taxonomy";
import { formatterOf } from "@repo/internationalization/src/formats";
import {
  Array as Arr,
  Option,
  Order,
  Record as Rec,
  Result,
  Schema,
  String as Str,
} from "effect";
import type { Locale } from "use-intl";
import type { MaterialPlacement } from "@/lib/content/material/navigation";
import {
  orderPlacements,
  readLeadSubject,
} from "@/lib/content/material/placement";
import { getCurriculumIndexHref } from "@/lib/curriculum/routes";
import { formatRouteTitle } from "@/lib/llms/format";
import { createResolvedRouteAlternates } from "@/lib/seo/alternates";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { toHeadAlternates } from "@/lib/seo/head";

/** Number of segments that form a topic hub path: namespace, subject, and topic. */
const TOPIC_PATH_SEGMENTS = 3;

/** Number of lead lessons named in a topic hub's SEO description. */
const TOPIC_DESCRIPTION_SAMPLE_LIMIT = 2;

/**
 * Extracts the three-segment topic hub path (`{namespace}/{subject}/{topic}`)
 * from a signed lesson public path, or none when the path does not name a lesson.
 */
export function readMaterialTopicPath(
  publicPath: string
): Option.Option<string> {
  const segments = Str.split(publicPath, "/");
  if (segments.length <= TOPIC_PATH_SEGMENTS) {
    return Option.none();
  }
  const prefix = Arr.take(segments, TOPIC_PATH_SEGMENTS);
  return Arr.every(prefix, Str.isNonEmpty)
    ? Option.some(Arr.join(prefix, "/"))
    : Option.none();
}

/** One published lesson sitemap entry used to derive topic hub routes. */
const MaterialSitemapLessonSchema = Schema.Struct({
  lastModified: Schema.String,
  publicPath: Schema.String,
});

/** Minimum lesson summary needed to derive topic hub SEO copy. */
const TopicLessonSummarySchema = Schema.Struct({
  title: Schema.String,
});

/** Interpolation values passed to the localized topic hub description message. */
const TopicDescriptionValuesSchema = Schema.Struct({
  context: Schema.String,
  count: Schema.Finite,
  sample: Schema.String,
  topic: Schema.String,
});

/**
 * Aggregates published lesson sitemap routes into unique, canonically sorted
 * topic hub routes, dating each topic by its most recently modified lesson.
 */
export function deriveMaterialTopicRoutes(
  routes: readonly (typeof MaterialSitemapLessonSchema.Type)[]
) {
  const grouped = Arr.groupBy(
    Arr.filterMap(routes, (route) =>
      Option.match(readMaterialTopicPath(route.publicPath), {
        onNone: () => Result.failVoid,
        onSome: (topicPath) =>
          Result.succeed({ lastModified: route.lastModified, topicPath }),
      })
    ),
    ({ topicPath }) => topicPath
  );
  const maxDate = Order.max(Order.String);
  const derived = Arr.map(Rec.toEntries(grouped), ([topicPath, members]) => ({
    lastModified: Arr.reduce(
      Arr.drop(members, 1),
      Arr.headNonEmpty(members).lastModified,
      (latest, item) => maxDate(latest, item.lastModified)
    ),
    path: `/${topicPath}`,
  }));
  return Arr.sortWith(derived, (route) => route.path, compareSitemapPaths);
}

/**
 * Resolves the localized subject display name from the stable material domain
 * key (`lesson.<domain>.<topic>`), falling back to formatting the subject slug.
 */
export function readMaterialSubjectName(
  materialKey: string,
  subjectSlug: string,
  translateSubject: (domain: PresentedMaterialDomain) => string
) {
  const domain = Arr.get(Str.split(materialKey, "."), 1);
  if (Option.isSome(domain) && isPresentedMaterialDomain(domain.value)) {
    return translateSubject(domain.value);
  }
  return formatRouteTitle(subjectSlug);
}

/** Deduplicates curriculum placements across a topic's lessons and orders them by catalog priority. */
export function dedupeTopicPlacements(
  placements: readonly MaterialPlacement[],
  programKeys: readonly string[]
) {
  const unique = Arr.dedupeWith(
    placements,
    (left, right) =>
      left.context.programKey === right.context.programKey &&
      left.context.nodeKey === right.context.nodeKey
  );
  return orderPlacements(unique, programKeys);
}

/**
 * Builds bidirectional hreflang alternates for a topic pillar hub strictly from
 * the locales that publish counterparts of its verified lesson group.
 */
export function readTopicAlternates(
  route: Pick<MaterialLessonProjection, "appLocale" | "parentPath">,
  alternates: readonly Pick<
    MaterialLessonProjection,
    "appLocale" | "parentPath"
  >[]
) {
  const unique = Arr.dedupeWith(
    alternates,
    (left, right) => left.appLocale === right.appLocale
  );
  return toHeadAlternates(
    createResolvedRouteAlternates(
      { appLocale: route.appLocale, publicPath: route.parentPath },
      Arr.map(unique, ({ appLocale, parentPath }) => ({
        appLocale,
        publicPath: parentPath,
      }))
    )
  );
}

/**
 * Builds both the structured BreadcrumbList entries and the visible trail for a
 * topic pillar hub, passing strictly through indexable site pages.
 */
export function buildTopicBreadcrumbs({
  homeLabel,
  locale,
  placements,
  subjectLabel,
  topicPath,
  topicTitle,
}: {
  readonly homeLabel: string;
  readonly locale: Locale;
  readonly placements: readonly MaterialPlacement[];
  readonly subjectLabel: string;
  readonly topicPath: string;
  readonly topicTitle: string;
}) {
  const trail = Option.match(Arr.head(placements), {
    onNone: () => [],
    onSome: (lead) => lead.trail,
  });
  return {
    entries: createBreadcrumbItems(locale, [
      { name: homeLabel, path: "" },
      { name: subjectLabel, path: getCurriculumIndexHref(locale) },
      ...Arr.map(trail, ({ label, publicPath }) => ({
        name: label,
        path: `/${publicPath}`,
      })),
      { name: topicTitle, path: `/${topicPath}` },
    ]),
    trail,
  };
}

/**
 * Builds unique, factual SEO title parts and description for a topic pillar hub
 * from its topic name, lead curriculum or subject context, lesson count, and
 * opening lesson titles.
 */
export function buildTopicSeoCopy({
  lessons,
  locale,
  placements,
  subjectTitle,
  topicTitle,
  translate,
}: {
  readonly lessons: readonly (typeof TopicLessonSummarySchema.Type)[];
  readonly locale: Locale;
  readonly placements: readonly MaterialPlacement[];
  readonly subjectTitle: string;
  readonly topicTitle: string;
  readonly translate: {
    readonly description: (
      values: typeof TopicDescriptionValuesSchema.Type
    ) => string;
    readonly lessonCount: (count: number) => string;
  };
}) {
  const context = Option.getOrElse(
    readLeadSubject(placements),
    () => subjectTitle
  );
  const sample = formatterOf(locale).list(
    Arr.map(
      Arr.take(lessons, TOPIC_DESCRIPTION_SAMPLE_LIMIT),
      ({ title }) => title
    ),
    "and"
  );
  return {
    description: translate.description({
      context,
      count: lessons.length,
      sample,
      topic: topicTitle,
    }),
    titleParts: [topicTitle, context, translate.lessonCount(lessons.length)],
  };
}
