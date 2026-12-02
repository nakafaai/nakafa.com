import { useRequired } from "@repo/design-system/hooks/required";
import { Array as Arr, Option } from "effect";
import type { ReactNode } from "react";
import { createContext, useLayoutEffect, useState } from "react";
import { useTranslations } from "use-intl";
import { useStore } from "zustand";
import { BreadcrumbHeaderPath } from "@/components/shared/breadcrumb/header";
import { PaginationContent } from "@/components/shared/content/pagination";
import { PageOutlineHeader } from "@/components/shared/page/outline";
import type {
  MaterialNavigationPage,
  MaterialPlacement,
} from "@/lib/content/material/navigation";
import {
  readMaterialNavigation,
  readMaterialPath,
} from "@/lib/content/material/navigation";
import type { PlacementStore } from "@/lib/content/material/placement";
import {
  createPlacementStore,
  findPlacement,
  keepPlacement,
  placementHint,
} from "@/lib/content/material/placement";
import {
  PLACEMENT_PATH_ATTRIBUTE,
  paintPlacement,
} from "@/lib/content/material/prepaint";
import { LANDING_TARGET } from "@/lib/routing/target";

/** One lesson page's navigation, its curriculum places, and the store of the one its address names. */
const PlacementContext = createContext<{
  readonly page: MaterialNavigationPage;
  readonly placements: readonly MaterialPlacement[];
  readonly store: PlacementStore;
} | null>(null);

/**
 * Holds the curriculum place that the `ctx` hint of the reader's address names.
 * The build writes every place of the lesson into its static page, so the browser
 * reads nothing: the root's prepaint script shows the path of the hint before the
 * first paint, and once React holds the page, the lesson's links take the place
 * too. The store starts empty, as the static page renders it, and this effect runs
 * before the browser paints, so a client navigation shows its path at once. The
 * context value never changes, so the streamed lesson keeps its HTML.
 */
export function MaterialPlacementProvider({
  children,
  hint,
  page,
  placements,
}: {
  children: ReactNode;
  /** The `ctx` hint of the reader's address. */
  hint: string | undefined;
  page: MaterialNavigationPage;
  placements: readonly MaterialPlacement[];
}) {
  const [value] = useState(() => ({
    page,
    placements,
    store: createPlacementStore(),
  }));

  useLayoutEffect(() => {
    const placement = findPlacement(value.placements, hint);
    keepPlacement(value.store, placement);
    placement.pipe(Option.map(placementHint), Option.getOrNull, paintPlacement);
    return () => paintPlacement(null);
  }, [hint, value]);

  return <PlacementContext value={value}>{children}</PlacementContext>;
}

/** Reads the provider's value and rejects a missing provider. */
function usePlacementContext() {
  return useRequired(PlacementContext, "usePlacementContext");
}

/** The lesson's navigation under the placement of the reader's address. */
function useMaterialNavigation() {
  const value = usePlacementContext();
  const placement = useStore(value.store, (state) => state.placement);
  return {
    navigation: readMaterialNavigation(value.page, Option.getOrNull(placement)),
    page: value.page,
  };
}

/**
 * One path of the lesson in its HTML: the place's, walking from the curriculum down
 * to its card, or with no place Home alone, which shows until the prepaint script names
 * another.
 */
function PlacementPath({ placement }: { placement: MaterialPlacement | null }) {
  const t = useTranslations("Common");
  const { page } = usePlacementContext();
  const hint = placement === null ? "" : placementHint(placement);
  return (
    <div
      className={placement === null ? "contents" : "hidden"}
      {...{ [PLACEMENT_PATH_ATTRIBUTE]: hint }}
    >
      <BreadcrumbHeaderPath
        home={LANDING_TARGET}
        homeLabel={t("home")}
        items={readMaterialPath(readMaterialNavigation(page, placement))}
        unfolds
      />
    </div>
  );
}

/**
 * The lesson's path: its own, and one for each curriculum place that shows it. All of
 * them stand in the static HTML, so a reader's `ctx` shows its path at the first
 * paint, with no read and no shift.
 */
export function MaterialBreadcrumb() {
  const { placements } = usePlacementContext();
  return (
    <>
      <PlacementPath placement={null} />
      {Arr.map(placements, (placement) => (
        <PlacementPath key={placementHint(placement)} placement={placement} />
      ))}
    </>
  );
}

/** The outline's link to the lesson, carrying its verified placement. */
export function MaterialHeading(heading: {
  description: ReactNode;
  title: ReactNode;
}) {
  const { navigation, page } = useMaterialNavigation();
  return (
    <PageOutlineHeader
      {...heading}
      context={navigation.currentContext}
      publicPath={page.route.publicPath}
    />
  );
}

/** The lesson's previous and next pages, carrying its verified placement. */
export function MaterialPagination() {
  const { navigation } = useMaterialNavigation();
  return <PaginationContent pagination={navigation.pagination} />;
}
