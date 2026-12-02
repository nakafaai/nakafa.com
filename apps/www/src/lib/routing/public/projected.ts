import type { AppLocale } from "@nakafa/aksara-contracts/locale";
import { ActiveAppLocaleSchema } from "@nakafa/aksara-contracts/locale";
import contentRelease from "@repo/backend/confect/_generated/refs/contentRelease";
import { PUBLIC_ROUTE_SURFACES } from "@repo/contents/route/surface";
import type { Locale } from "@repo/internationalization/src/locale";
import { decodeLocale } from "@repo/internationalization/src/locale";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { matchesPreviewRoute } from "@/lib/content/preview/route";
import { readPublishedProgramPath } from "@/lib/content/program/path";
import { readActiveContentRoute } from "@/lib/content/published/route";
import { queryContentStore } from "@/lib/content/store/query";

const ProjectedHtmlRouteInputSchema = Schema.Struct({
  hasAttemptCapability: Schema.Boolean,
  pathname: Schema.String,
});
type ProjectedHtmlRouteInput = typeof ProjectedHtmlRouteInputSchema.Type;

/** A try-out set's path below its namespace: its country, exam, group, track and set. Its sections add one. */
const TRYOUT_SET_SEGMENTS = 5;

/** A material topic hub's path below its namespace: its subject and topic. */
const MATERIAL_TOPIC_SEGMENTS = 2;

/** Resolves one material HTML route (lesson or topic pillar hub) against a single active release snapshot. */
const readProjectedMaterialRouteRejection = Effect.fn(
  "www.routing.publicHtml.materialRejection"
)(function* (
  locale: Locale,
  appLocale: AppLocale,
  publicPath: string,
  segmentCount: number
) {
  if (segmentCount === MATERIAL_TOPIC_SEGMENTS) {
    const reference = yield* queryContentStore(contentRelease.reference.read, {
      input: {
        appLocale,
        kind: "route",
        publicPath,
      },
    });
    return reference ? null : locale;
  }
  const ownership = yield* readActiveContentRoute({
    appLocale,
    family: "material",
    publicPath,
  });
  return ownership.kind === "found" ? null : locale;
});

/**
 * Reads projected HTML routes that must return a hard 404 when absent.
 *
 * AFDocs checks fabricated URLs for soft 404s. The exact Convex lookup keeps
 * that guarantee without rebuilding the complete content projection per
 * request.
 *
 * @see https://afdocs.dev/checks/url-stability
 */
export const readProjectedHtmlRouteRejection = Effect.fn(
  "www.routing.publicHtml.projectedRejection"
)(function* ({ hasAttemptCapability, pathname }: ProjectedHtmlRouteInput) {
  const [rawLocale, namespace, ...pathSegments] = Arr.filter(
    pathname.split("/"),
    Boolean
  );
  const decodedLocale = decodeLocale(rawLocale);
  if (!(namespace && Option.isSome(decodedLocale))) {
    return null;
  }
  const locale = decodedLocale.value;
  const surface = Arr.findFirst(
    PUBLIC_ROUTE_SURFACES,
    (item) => item.routeSlugs[locale] === namespace
  );
  if (Option.isNone(surface)) {
    return null;
  }
  if (
    pathSegments.length === 0 &&
    (surface.value.key === "curriculum" || surface.value.key === "tryout")
  ) {
    return null;
  }
  const publicPath = Arr.join([namespace, ...pathSegments], "/");
  const appLocale = ActiveAppLocaleSchema.make(locale);
  if (
    yield* matchesPreviewRoute({
      appLocale,
      publicPath,
    })
  ) {
    return null;
  }
  if (surface.value.key === "subject") {
    return yield* readProjectedMaterialRouteRejection(
      locale,
      appLocale,
      publicPath,
      pathSegments.length
    );
  }
  if (surface.value.key === "curriculum") {
    const ownership = yield* readPublishedProgramPath(locale, publicPath);
    if (!ownership.managed) {
      return locale;
    }
    return ownership.route?.sitemap ? null : locale;
  }
  if (
    hasAttemptCapability &&
    (pathSegments.length === TRYOUT_SET_SEGMENTS ||
      pathSegments.length === TRYOUT_SET_SEGMENTS + 1)
  ) {
    return null;
  }
  const reference = yield* queryContentStore(contentRelease.reference.read, {
    input: {
      appLocale,
      kind: "route",
      publicPath,
    },
  });
  return reference ? null : locale;
});
