import { getRouteApi, useLocation, useParams } from "@tanstack/react-router";
import { Effect, Option, Schema } from "effect";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslations } from "use-intl";
import { ConvexIsland } from "@/components/providers/island";
import { PageList } from "@/components/shared/page/body";
import {
  PagePane,
  Panes,
  PanesList,
  PanesProvider,
} from "@/components/shared/page/panes";
import { TableFiltersProvider } from "@/components/shared/table/toolbar";
import { useTryoutSetData } from "@/components/tryout/catalog/table/data";
import { TryoutSetFrame } from "@/components/tryout/catalog/table/frame";
import {
  CatalogQuery,
  catalogSearchOf,
} from "@/components/tryout/catalog/table/query";
import { TryoutSetTableContext } from "@/components/tryout/catalog/table/selection";
import type {
  TryoutSetListArgs,
  TryoutSetPage,
  TryoutSetRequest,
  TryoutSetSelectionChange,
} from "@/components/tryout/catalog/table/types";
import {
  commitVisitorWindow,
  requestVisitorSets,
  startVisitorSets,
  syncVisitorSets,
  VisitorSetReadError,
  visitorReadInput,
  visitorSetView,
  visitorWindowKey,
} from "@/components/tryout/catalog/table/visitor";
import { readTryoutTrackListFn } from "@/components/tryout/route/catalog.functions";
import { getTryoutPublicPath } from "@/components/tryout/route/path";

/** Props of the discovery table: the build's payload, optional guide content below the list, and the open set's pane. */
export interface TryoutSetTableProps {
  /** Structured landing guide rendered below the full-height table card inside the scrollable pane. */
  after?: ReactNode;
  /** The list request that the loader's answer holds and the result it resolved to. */
  bootstrap: {
    readonly args: TryoutSetListArgs;
    readonly result: TryoutSetPage;
  };
  /** The pane of the set the address opens, drawn beside the table. */
  children: ReactNode;
}

/** The track's layout route, whose validated search is the catalog's filter, sort and direction. */
const catalogRoute = getRouteApi(
  "/$locale/_main/try-out/$country/$exam/$group/$track"
);

/**
 * Displays one complete discovery result with independent URL controls. A learner's
 * table reads the page's live query once its client exists, and shows the build's
 * rows until its own arrive. A visitor's table reads the loader's first page, and
 * each further window through the server function, so no visitor opens a socket. A change of filter, sort or direction is a navigation
 * that adds a history entry and keeps the scroll position.
 */
export function TryoutSetTable({
  after,
  bootstrap,
  children,
}: TryoutSetTableProps) {
  const t = useTranslations("Tryouts");
  /**
   * The selection reads the address, which a navigation updates at once. The route
   * match commits only when the track loader resolves, so its search would hold the
   * controls and the request on the old selection until the server call returned.
   */
  const selection = useLocation({
    select: (location) => Schema.decodeSync(CatalogQuery)(location.search),
  });
  const navigate = catalogRoute.useNavigate();
  const params = catalogRoute.useParams();
  // The set the address opens, by the path its row is keyed by.
  const shown = Option.map(
    Option.fromNullishOr(
      useParams({ select: (all) => all.set, strict: false })
    ),
    (set) => getTryoutPublicPath({ ...params, set })
  );
  const request: TryoutSetRequest = {
    countryKey: bootstrap.args.countryKey,
    examKey: bootstrap.args.examKey,
    filter: selection.status,
    level: selection.level,
    locale: bootstrap.args.locale,
    sort: { direction: selection.direction, field: selection.sort },
    trackKey: bootstrap.args.trackKey,
  };
  const select = (change: TryoutSetSelectionChange) =>
    navigate({
      hash: true,
      replace: false,
      resetScroll: false,
      search: (previous) => ({ ...previous, ...change }),
      state: true,
    });
  const closeSet = () =>
    navigate({
      params,
      resetScroll: false,
      search: catalogSearchOf,
      to: "/$locale/try-out/$country/$exam/$group/$track",
    });
  return (
    <TryoutSetTableContext
      value={{
        filter: request.filter,
        level: request.level,
        onClose: closeSet,
        onFilter: (filter) => select({ status: filter }),
        onLevel: (level) => select({ level }),
        onSort: (sort) =>
          select({ direction: sort.direction, sort: sort.field }),
        shown,
        sort: request.sort,
      }}
    >
      <TableFiltersProvider>
        <PanesProvider wideFrom="lg">
          <Panes fill="parent" id="tryout-sets">
            <PanesList>
              <div className="flex h-full min-h-0 shrink-0 flex-col">
                <PageList>
                  <ConvexIsland
                    fallback={
                      <TryoutSetVisitorCatalog
                        bootstrap={bootstrap}
                        request={request}
                      />
                    }
                    keepsPress
                  >
                    <TryoutSetSignedCatalog
                      bootstrap={bootstrap}
                      request={request}
                    />
                  </ConvexIsland>
                </PageList>
              </div>
              {after}
            </PanesList>
            {/* The open set stands outside the table, so it outlives the visitor's table turning into the learner's. */}
            <PagePane
              closeButton={false}
              label={t("set-pane")}
              onClose={closeSet}
              open={Option.isSome(shown)}
            >
              {children}
            </PagePane>
          </Panes>
        </PanesProvider>
      </TableFiltersProvider>
    </TryoutSetTableContext>
  );
}

/** The props of both variants: the server payload and the request on screen. */
interface VariantProps {
  bootstrap: TryoutSetTableProps["bootstrap"];
  request: TryoutSetRequest;
}

/** A learner's table: the page's live query, which starts from the loader's first page. */
function TryoutSetSignedCatalog({ bootstrap, request }: VariantProps) {
  const data = useTryoutSetData({ bootstrap, request });
  return <TryoutSetFrame data={data} />;
}

/** Reads one window of a track for a visitor through the server function, at the server boundary. */
const readVisitorWindow = Effect.fn("www.tryout.catalog.readVisitorWindow")(
  function* (request: TryoutSetRequest, numItems: number) {
    return yield* Effect.tryPromise({
      try: () =>
        readTryoutTrackListFn({ data: visitorReadInput(request, numItems) }),
      catch: (cause) => new VisitorSetReadError({ cause }),
    });
  }
);

/**
 * A visitor's table. The loader's first page is the first rows. A change of filter
 * or sort navigates, so the loader reads the window of the new selection once, and
 * the table reads a window of its own only to load more. The pure state in
 * `visitor.ts` decides which response may commit.
 */
function TryoutSetVisitorCatalog({ bootstrap, request }: VariantProps) {
  const [stored, setStored] = useState(() => startVisitorSets(bootstrap));
  const state = syncVisitorSets(stored, bootstrap);
  if (state !== stored) {
    setStored(state);
  }

  /** Reads the next window of the request on screen, and commits it when it arrives. */
  function loadMore(numItems: number) {
    const key = visitorWindowKey(request, numItems);
    setStored((previous) =>
      requestVisitorSets(
        syncVisitorSets(previous, bootstrap),
        request,
        numItems
      )
    );
    Effect.runFork(
      commitVisitorWindow({
        commit: setStored,
        key,
        read: readVisitorWindow(request, numItems),
      })
    );
  }

  const view = visitorSetView(state, request);
  return (
    <TryoutSetFrame
      data={{
        busy: view.busy,
        error: view.error,
        hasMore: view.hasMore,
        loadMore: () => loadMore(view.nextSize),
        offline: view.offline,
        rows: view.rows,
        shared: true,
        snapshotId: view.snapshotId,
      }}
    />
  );
}
