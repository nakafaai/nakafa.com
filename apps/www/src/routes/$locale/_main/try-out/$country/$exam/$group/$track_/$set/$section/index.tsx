import { createFileRoute, notFound } from "@tanstack/react-router";
import { Schema } from "effect";
import { ClockProvider } from "@/components/player/now";
import { ConvexIsland } from "@/components/providers/island";
import { ShellLockCarry, usePrepaintRelease } from "@/components/sidebar/lock";
import { AppNotFound } from "@/components/state/app";
import {
  TryoutPractice,
  TryoutPracticeSession,
  useTryoutPracticing,
} from "@/components/tryout/practice/deferred";
import { TryoutAttemptReview } from "@/components/tryout/review/deferred";
import { readTryoutSectionFn } from "@/components/tryout/route/attempt.functions";
import { createTryoutHead } from "@/components/tryout/route/head";
import {
  useAttemptSignIn,
  useKeptLearnerRead,
  useLearnerSection,
} from "@/components/tryout/route/live";
import { TryoutAttemptSearch } from "@/components/tryout/route/search";
import { TryoutPressProvider } from "@/components/tryout/runtime/start";
import { TryoutSectionPageClient } from "@/components/tryout/section/client";
import { TryoutPage } from "@/components/tryout/shell/header";
import { readStaticData } from "@/lib/static/data";

/**
 * One section of a set. Its catalog view is shared, so the build prerenders it and
 * keeps its answer, and every URL of the section reads that answer: the Worker
 * renders nothing personal. A signed-in learner's attempt through it, and the one a
 * URL names with `?attemptId`, are read in the browser once the session is known
 * (`useLearnerSection`), and a URL bound to an attempt answers for that attempt alone.
 */
/** The read of a page without a Convex client: a visitor's. */
const VISITOR = { kind: "visitor" } as const;

export const Route = createFileRoute(
  "/$locale/_main/try-out/$country/$exam/$group/$track_/$set/$section/"
)({
  validateSearch: Schema.toStandardSchemaV1(TryoutAttemptSearch),
  loader: async ({ params }) => {
    const route = await readStaticData(readTryoutSectionFn, {
      country: params.country,
      exam: params.exam,
      group: params.group,
      locale: params.locale,
      section: params.section,
      set: params.set,
      track: params.track,
    });
    if (route.kind === "notFound") {
      throw notFound();
    }
    return route;
  },
  head: ({ loaderData, match, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    const isBareAddress =
      match.search.attemptId === undefined &&
      match.search.mode === undefined &&
      match.search.question === undefined &&
      match.search.view === undefined;
    return createTryoutHead({
      alternates: loaderData.head.alternates,
      canonicalPath: loaderData.head.canonicalPath,
      description: loaderData.head.description,
      image: loaderData.head.image,
      // Bare section addresses stay playable at HTTP 200 with noindex,follow; personal attempt and query
      // views stay noindex,nofollow.
      indexable: loaderData.head.indexable && isBareAddress,
      jsonLd: [],
      locale: params.locale,
      robotsFollow: isBareAddress,
      title: loaderData.head.title,
    });
  },
  component: TryoutSectionPage,
});

function TryoutSectionPage() {
  const sectionPath = Route.useLoaderData({
    select: (route) => route.sectionPath,
  });
  return (
    // A visitor's page holds no Convex client, so it draws the section as every visitor sees it, which the
    // build prerenders; a learner's page reads their attempt once it holds the client. A press belongs
    // to its page, so the next section never starts by itself.
    <TryoutPressProvider key={sectionPath}>
      <ConvexIsland fallback={<TryoutSectionVisitor />} keepsPress>
        <TryoutSectionLearner />
      </ConvexIsland>
    </TryoutPressProvider>
  );
}

/** The section as every visitor sees it. An address bound to an attempt goes to sign-in. */
function TryoutSectionVisitor() {
  const route = Route.useLoaderData();
  const search = Route.useSearch();
  useAttemptSignIn({ publicPath: route.sectionPath, search });
  return <TryoutSectionView learner={VISITOR} />;
}

/** A learner's section: their attempt through it, read in the browser (`useLearnerSection`). */
function TryoutSectionLearner() {
  const route = Route.useLoaderData();
  const search = Route.useSearch();
  const learner = useKeptLearnerRead(
    useLearnerSection({
      page: route.page,
      publicPath: route.sectionPath,
      search,
      setPath: route.setPath,
    })
  );
  return (
    <>
      <ShellLockCarry pending={learner.kind === "pending"} />
      <TryoutSectionView learner={learner} />
    </>
  );
}

/** Draws the section from the learner read: the attempt's page, or the catalog's while there is none. */
function TryoutSectionView({
  learner,
}: {
  readonly learner: ReturnType<typeof useLearnerSection>;
}) {
  const route = Route.useLoaderData();
  const practicing = useTryoutPracticing();
  // A read that answered decides the shell's lock, so the first frame's lock can go.
  usePrepaintRelease(
    learner.kind === "attempt" ||
      learner.kind === "none" ||
      learner.kind === "notFound"
  );
  if (learner.kind === "notFound") {
    return <AppNotFound locale={route.route.locale} />;
  }
  // The section's practice, for a learner whose read answered.
  if (practicing && (learner.kind === "attempt" || learner.kind === "none")) {
    const { section, set } = route.page;
    const target = {
      countryKey: set.countryKey,
      examKey: set.examKey,
      locale: route.route.locale,
      sectionKey: section.sectionKey,
      setKey: set.setKey,
      trackKey: set.trackKey,
    };
    return (
      <TryoutPage>
        <TryoutPractice target={target} title={section.title}>
          <TryoutPracticeSession
            returnAddress={{ publicPath: route.setPath }}
            target={target}
            title={section.title}
          />
        </TryoutPractice>
      </TryoutPage>
    );
  }
  const view =
    learner.kind === "attempt"
      ? learner.value
      : {
          binding: null,
          content: null,
          page: route.page,
          setPath: route.setPath,
        };
  return (
    // The clock starts again with the attempt, so its first render reads the browser's time.
    <ClockProvider
      key={view.binding?.attemptId ?? "catalog"}
      renderedAt={route.now}
    >
      <TryoutSectionPageClient
        binding={view.binding}
        content={view.content}
        page={view.page}
        parts={route.parts}
        pending={learner.kind === "pending"}
        route={route.route}
        setPath={view.setPath}
        visitor={learner.kind === "visitor"}
      >
        <TryoutAttemptReview binding={view.binding} />
      </TryoutSectionPageClient>
    </ClockProvider>
  );
}
