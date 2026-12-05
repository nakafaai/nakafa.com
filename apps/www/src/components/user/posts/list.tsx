import type { Ref } from "@confect/core";
import { PaginatedQueryResult, usePaginatedQuery } from "@confect/react";
import { POST_PAGE_SIZE } from "@repo/backend/client/posts/list";
import posts from "@repo/backend/confect/_generated/refs/posts";
import { ErrorBoundary } from "@repo/design-system/components/ui/error-boundary";
import { Intersection } from "@repo/design-system/components/ui/intersection";
import { useRequired } from "@repo/design-system/hooks/required";
import { useRouter } from "@tanstack/react-router";
import { Array as Arr, Option } from "effect";
import { createContext, useCallback, useLayoutEffect, useState } from "react";
import { useLocale, useTranslations } from "use-intl";
import { useConvexAuth } from "@/components/auth/convex";
import { ConvexIsland } from "@/components/providers/island";
import { DataFailure } from "@/components/state/failure";
import { useAgeClock } from "@/components/user/ages";
import { FeedEmpty, FeedNotice } from "@/components/user/feed";
import { useVisitorList } from "@/components/user/paging";
import { PostComposer } from "@/components/user/posts/composer";
import type { PostsView } from "@/components/user/posts/live";
import {
  failedView,
  livePostsArgs,
  postsView,
} from "@/components/user/posts/live";
import {
  PostDraftProvider,
  PostsProvider,
  usePostDraft,
  usePostsContext,
} from "@/components/user/posts/provider";
import { PostRow } from "@/components/user/posts/row";
import { visitorListView } from "@/components/user/visitor";
import { profilePostsPageFn } from "@/lib/account/profile.functions";
import type { PublicProfile } from "@/lib/profile/public";

/**
 * The posts of one profile, newest first. The first page comes from the server,
 * so it is on the screen before the browser connects, and the live list takes
 * its place with the same posts. The composer shows, and the More menus of the
 * rows, only when the viewer owns the profile. The actions wait until the live
 * list holds its first page, so every change made in the list shows at once.
 */
export function UserPosts({
  first,
  isOwner,
  now: serverNow,
  profile,
}: {
  /** The first page the server read, or none when the viewer may not read it, so the live list loads the page. */
  first: Option.Option<Ref.Returns<typeof posts.queries.list>>;
  isOwner: boolean;
  now: number;
  profile: PublicProfile;
}) {
  const clock = useAgeClock(serverNow);
  // A Retry reads the loader again, which hands the list its first page, and
  // changes the key, which remounts the list so that it asks the server again.
  // The draft lives in the provider above the list, so it stays. The boundary
  // catches an error the list throws, so the header and the tabs stay on the
  // screen and the failure shows above the server's page.
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const onRetry = useCallback(() => {
    setAttempt((count) => count + 1);
    router.invalidate();
  }, [router]);

  return (
    <PostDraftProvider>
      <PostsProvider
        clock={clock}
        isOwner={isOwner}
        onRetry={onRetry}
        profile={profile}
      >
        {isOwner ? <PostComposer profile={profile} /> : null}
        <ErrorBoundary
          fallbackRender={() => (
            <PostsPanel
              view={first.pipe(
                Option.map((page) => page.page),
                failedView
              )}
            />
          )}
          key={attempt}
        >
          <PostsFirstPageContext value={first}>
            <PostsFeed key={profile._id} />
          </PostsFirstPageContext>
        </ErrorBoundary>
      </PostsProvider>
    </PostDraftProvider>
  );
}

/**
 * The posts of one profile for every viewer. A visitor has no client, so the list
 * reads its next pages through the server. A signed-in viewer's live list takes
 * its place once the page holds a client.
 */
function PostsFeed() {
  return (
    <ConvexIsland fallback={<VisitorPostsFeed />}>
      <LivePostsFeed />
    </ConvexIsland>
  );
}

/** The first page the server read, which both variants of the list start from. */
const PostsFirstPageContext = createContext<Option.Option<
  Ref.Returns<typeof posts.queries.list>
> | null>(null);

/** Reads the first page of the list around a variant. */
function usePostsFirstPage() {
  return useRequired(PostsFirstPageContext, "usePostsFirstPage");
}

/** A visitor's list: the loader's first page, then the next pages the server reads by their cursor. */
function VisitorPostsFeed() {
  const first = usePostsFirstPage();
  const { profile } = usePostsContext();
  const locale = useLocale();
  const { list, loadMore } = useVisitorList({
    first: Option.getOrUndefined(first),
    readPage: (cursor) =>
      profilePostsPageFn({
        data: { cursor, locale, username: profile.username },
      }),
  });

  return (
    <PostsPanel
      onLoadMore={list.isDone || list.pending ? undefined : loadMore}
      view={visitorListView(list)}
    />
  );
}

/**
 * The live list of one profile. It asks for the posts once Convex has settled
 * the session, and `postsView` decides what it shows from the answer and the
 * server's first page.
 */
function LivePostsFeed() {
  const first = usePostsFirstPage();
  const { profile } = usePostsContext();
  const isSettled = useConvexAuth((auth) => !auth.isLoading);
  const live = usePaginatedQuery(
    posts.queries.list,
    livePostsArgs(profile._id, isSettled),
    { initialNumItems: POST_PAGE_SIZE }
  );

  return (
    <PostsPanel
      onLoadMore={
        PaginatedQueryResult.isCanLoadMore(live)
          ? () => live.loadMore(POST_PAGE_SIZE)
          : undefined
      }
      view={postsView(
        live,
        Option.map(first, (page) => page.page)
      )}
    />
  );
}

/**
 * What the Posts tab shows, as its view decides it: the failure with its Retry,
 * the rows, the empty sentence, and the next page, which loads as the end of the
 * rows comes near. The rows stay inert until the list takes a change, and the
 * composer above learns the same, so Post waits for it.
 */
function PostsPanel({
  onLoadMore,
  view,
}: {
  onLoadMore?: (() => void) | undefined;
  view: PostsView;
}) {
  const t = useTranslations("Posts");
  const { onRetry } = usePostsContext();
  const setReady = usePostDraft((draft) => draft.setReady);
  useLayoutEffect(() => {
    setReady(view.ready);
  }, [setReady, view.ready]);

  return (
    <div className="flex flex-col">
      {view.failed && (
        <FeedNotice>
          <DataFailure onRetry={onRetry} />
        </FeedNotice>
      )}
      <div className="flex flex-col" inert={!view.ready}>
        {Arr.map(view.rows, (post) => (
          <PostRow key={post._id} post={post} />
        ))}
        {view.empty && <FeedEmpty>{t("empty")}</FeedEmpty>}
        {onLoadMore && (
          <Intersection key={view.rows.length} onIntersect={onLoadMore} />
        )}
      </div>
    </div>
  );
}
