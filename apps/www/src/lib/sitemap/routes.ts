import { compareSitemapPaths } from "@repo/backend/confect/contentRelease/sitemap";
import { Array as Arr, Effect, HashSet } from "effect";
import { readPublishedPageCatalog } from "@/lib/content/page/catalog";
import { readPublishedQuranCatalog } from "@/lib/content/quran/publication";
import {
  readPublishedTryoutSitemap,
  readPublishedTryoutSitemapCount,
} from "@/lib/content/tryout/sitemap";
import { readUnlistedCurriculumPaths } from "@/lib/curriculum/listing.server";
import { COMPARE_ROUTES } from "@/lib/marketing/compare";
import {
  CONSUMER_FEATURE_ROUTES,
  SCHOOL_CAPABILITY_ROUTES,
} from "@/lib/marketing/features";
import type { SitemapDates } from "@/lib/sitemap/dates";
import { readSitemapDates } from "@/lib/sitemap/dates";
import { readFamilyPartition, routeToPath } from "@/lib/sitemap/family";
import {
  getSitemapPageDescriptor,
  isArticleSitemapPage,
  isMaterialSitemapPage,
  isPageSitemapPage,
  isProgramSitemapPage,
  isQuranSitemapPage,
  isTryoutSitemapPage,
  SitemapPageNotFoundError,
} from "@/lib/sitemap/identity";
import { pinSitemapRelease } from "@/lib/sitemap/pin";
import { isTryoutHubPath } from "@/lib/tryout/listing";

const curriculaRoute = "/curricula";
const tryoutRoute = "/try-out";

/** Static top-level routes in canonical lexical order. */
export const baseRoutes: readonly string[] = [
  "/",
  "/articles",
  ...COMPARE_ROUTES,
  "/contributor",
  curriculaRoute,
  ...CONSUMER_FEATURE_ROUTES,
  "/pricing",
  "/quran",
  "/school",
  ...Arr.filter(SCHOOL_CAPABILITY_ROUTES, (route) => route < "/school/pricing"),
  "/school/pricing",
  ...Arr.filter(SCHOOL_CAPABILITY_ROUTES, (route) => route > "/school/pricing"),
  "/search",
  tryoutRoute,
];

/** Dates routes by their snapshot family, and leaves them undated when it has no date. */
function dateRoutes<Route>(
  routes: readonly Route[],
  lastModified: string | null
) {
  return lastModified === null
    ? routes
    : Arr.map(routes, (route) => ({ ...route, lastModified }));
}

/**
 * The date of a base route that lists one snapshot family. The other base routes
 * are built with the code and hold no published content, so no date is true of them.
 */
function readBaseRouteDate(path: string, dates: SitemapDates) {
  if (path === curriculaRoute) {
    return dates.program;
  }
  return path === tryoutRoute ? dates.assessment : null;
}

/** Reads the bounded routes and shared metadata for one sitemap page. */
export const readSitemapRoutePage = Effect.fn("www.sitemap.routePage")(
  function* (pageId: string) {
    const page = yield* Effect.fromOption(
      getSitemapPageDescriptor(pageId)
    ).pipe(Effect.mapError(() => new SitemapPageNotFoundError({ pageId })));

    if (isArticleSitemapPage(page) || isMaterialSitemapPage(page)) {
      return yield* readFamilyPartition(
        pageId,
        page.kind,
        page.locale,
        page.partition
      );
    }

    if (isProgramSitemapPage(page)) {
      const [{ routes }, unlisted] = yield* Effect.all([
        readFamilyPartition(pageId, page.kind, page.locale, page.partition),
        readUnlistedCurriculumPaths(page.locale),
      ]);
      const { program } = yield* readSitemapDates();
      // A curriculum page that lists no lessons stays a page the build writes, but the sitemap leaves it out.
      const marked = Arr.map(routes, (route) =>
        HashSet.has(unlisted, route.path.slice(1))
          ? { ...route, unlisted: true as const }
          : route
      );
      return { routes: dateRoutes(marked, program) };
    }

    if (isTryoutSitemapPage(page)) {
      const { missing, verify } = yield* pinSitemapRelease(pageId, page.locale);
      // The page number comes from the request, and only a page below the
      // count can exist, so no other number is ever read or stored.
      const { pageCount } = yield* readPublishedTryoutSitemapCount(page.locale);
      if (page.page >= pageCount) {
        return yield* missing;
      }
      const artifact = yield* readPublishedTryoutSitemap(
        page.locale,
        page.page
      );
      if (!artifact) {
        return yield* missing;
      }
      // A country or a group holds no sets of its own: the build writes it, the sitemap leaves it out.
      const artifactRoutes = Arr.map(artifact.paths, (publicPath) =>
        isTryoutHubPath(publicPath)
          ? { path: routeToPath(publicPath), unlisted: true as const }
          : { path: routeToPath(publicPath) }
      );
      const { assessment } = yield* readSitemapDates();
      yield* verify;
      return {
        routes: dateRoutes(
          Arr.sortWith(
            artifactRoutes,
            (route) => route.path,
            compareSitemapPaths
          ),
          assessment
        ),
      };
    }

    if (isPageSitemapPage(page)) {
      const { missing, verify } = yield* pinSitemapRelease(pageId, page.locale);
      const catalog = yield* readPublishedPageCatalog();
      const projections = Arr.filter(
        catalog.projections,
        (projection) => projection.appLocale === page.locale
      );
      if (projections.length === 0) {
        return yield* missing;
      }
      const projectionRoutes = Arr.map(projections, (projection) => ({
        lastModified:
          projection.metadata.dateModified ?? projection.metadata.datePublished,
        path: routeToPath(projection.publicPath),
      }));
      const routes = Arr.sortWith(
        projectionRoutes,
        (route) => route.path,
        compareSitemapPaths
      );
      yield* verify;
      return {
        routes,
      };
    }

    if (isQuranSitemapPage(page)) {
      const { verify } = yield* pinSitemapRelease(pageId, page.locale);
      const { surahs } = yield* readPublishedQuranCatalog();
      yield* verify;
      // The sitemap leaves the Quran out (`isUnlistedPath`); these routes only
      // tell the build which surah pages to write, so they carry no date.
      return {
        routes: Arr.map(surahs, (surah) => ({
          path: `/quran/${surah.number}`,
        })),
      };
    }

    const dates = yield* readSitemapDates();
    return {
      // The curriculum chooser and the try-out hub list no lessons or sets of
      // their own: the build writes them, the sitemap leaves them out.
      routes: Arr.flatMap(baseRoutes, (path) =>
        dateRoutes(
          [
            path === curriculaRoute || path === tryoutRoute
              ? { path, unlisted: true as const }
              : { path },
          ],
          readBaseRouteDate(path, dates)
        )
      ),
    };
  }
);
