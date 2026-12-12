import { Array as Arr, Effect, HashSet } from "effect";
import type { Locale } from "use-intl";
import { readPublishedMaterialCards } from "@/lib/content/program/cards";
import { readPublishedProgramRoute } from "@/lib/content/program/route";
import { readRuntimeCurriculumCatalog } from "@/lib/curriculum/model";
import { isRenderableCurriculumView } from "@/lib/curriculum/routes";

/*
 * A curriculum page that lists no lessons of its own, such as a curriculum's root,
 * a class or a subject whose lessons are not out yet, is a hub: it only leads to
 * other pages. Search does not list it: its head says `noindex,follow` and the
 * sitemap leaves it out, while the page, its address and everything it shows stay.
 * This module reads that rule for the sitemap; a page's head reads it from the
 * material cards it already holds.
 */

/** Reads one route of the release: whether it lists lessons, and the renderable pages under it. */
const readRoute = Effect.fn("www.curriculum.listing.readRoute")(function* (
  locale: Locale,
  publicPath: string
) {
  const published = yield* readPublishedProgramRoute(locale, publicPath);
  const cards =
    published.route === null
      ? []
      : yield* readPublishedMaterialCards({
          contexts: published.contexts,
          groups: published.groups,
          locale,
          materials: published.materials,
          route: published.route,
        });
  return {
    children: Arr.filter(published.children, isRenderableCurriculumView),
    isHub: Arr.isReadonlyArrayEmpty(cards),
  };
});

/** Collects the hubs at and under one route of the release, down to its last level. */
const collectHubs = Effect.fn("www.curriculum.listing.collect")(function* (
  locale: Locale,
  publicPath: string
): Effect.fn.Return<
  readonly string[],
  Effect.Error<ReturnType<typeof readRoute>>
> {
  const { children, isHub } = yield* readRoute(locale, publicPath);
  const below = yield* Effect.forEach(
    children,
    (child) => collectHubs(locale, child.publicPath),
    { concurrency: "unbounded" }
  );
  return Arr.appendAll(isHub ? [publicPath] : [], Arr.flatten(below));
});

/**
 * Reads every curriculum page of one locale that lists no lessons of its own,
 * walking each curriculum of the catalog from its root, for the sitemap to leave out.
 */
export const readUnlistedCurriculumPaths = Effect.fn(
  "www.curriculum.listing.readUnlisted"
)(function* (locale: Locale) {
  const catalog = yield* readRuntimeCurriculumCatalog(locale);
  const hubs = yield* Effect.forEach(
    catalog.entries,
    ({ route }) => collectHubs(locale, route.publicPath),
    { concurrency: "unbounded" }
  );
  return HashSet.fromIterable(Arr.flatten(hubs));
});
